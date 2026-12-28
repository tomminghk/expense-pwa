'use strict';
/* 記帳 PWA — local-first, IndexedDB, CSV 備份
   CSV 欄位（固定次序）：date,category,description,amount,calculation
   calculation 放最後、可空，舊數據冇數式都兼容。 */

const APP_VERSION = 'v15';
if (typeof window !== 'undefined') window.__expenseAppVersion = APP_VERSION;
const DEFAULT_CATEGORIES = ['Education', 'Entertainment', 'Food', 'Give', 'Health', 'Others', 'Travel'];

/* ---------- 純函數（可獨立測試） ---------- */

// 計數式求值：只支援數字、小數、+、-（開頭可負）。回傳仙（整數）或 null。
function evalExpressionCents(expr) {
  if (typeof expr !== 'string') return null;
  const s = expr.replace(/\s+/g, '').replace(/−/g, '-');
  if (!s) return null;
  if (!/^-?\d+(\.\d+)?([+-]\d+(\.\d+)?)*$/.test(s)) return null;
  const parts = s.match(/[+-]?\d+(\.\d+)?/g);
  let total = 0;
  for (const p of parts) total += Math.round(parseFloat(p) * 100);
  return total;
}

function centsToAmount(cents) {
  return (cents / 100).toFixed(2);
}
function formatMoney(cents) {
  const sign = cents < 0 ? '-' : '';
  return sign + '$' + Math.abs(cents / 100).toLocaleString('en-HK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function amountToCents(str) {
  if (str == null) return null;
  const s = String(str).trim().replace(/[$,\s]/g, '').replace(/^\((.*)\)$/, '-$1');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Math.round(parseFloat(s) * 100);
}

// 日期正規化：接受 YYYY-MM-DD、YYYY/MM/DD、DD/MM/YYYY、DD-MM-YYYY
function normalizeDate(str) {
  if (!str) return null;
  const s = String(str).trim();
  let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return null;
}

function csvEscape(v) {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function entriesToCsv(entries) {
  const lines = ['date,category,description,amount,calculation'];
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date) || (a.createdAt || 0) - (b.createdAt || 0));
  for (const e of sorted) {
    lines.push([e.date, e.category, e.description, centsToAmount(e.amountCents), e.calculation || ''].map(csvEscape).join(','));
  }
  return lines.join('\r\n') + '\r\n';
}

// CSV 解析（支援引號、欄內逗號／換行、BOM）。
// 容忍 Hello Expense 嗰種冇 escape 嘅引號（例如 description 入面嘅 65" TV）：
// 引號只有喺欄位開頭先算開引號；引號後面唔係逗號／換行就當普通字元。
function parseCsv(text) {
  const s = String(text).replace(/^\uFEFF/, '');
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inQuotes) {
      if (c === '"') {
        const next = s[i + 1];
        if (next === '"') { field += '"'; i++; }
        else if (next === ',' || next === '\n' || next === '\r' || next === undefined) inQuotes = false;
        else field += '"';
      } else field += c;
    } else if (c === '"' && field === '') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some(f => f.trim() !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some(f => f.trim() !== '')) rows.push(row);
  return rows;
}

// Hello Expense 日期係 M/D/YYYY
function normalizeDateUS(str) {
  if (!str) return null;
  const m = String(str).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
  return normalizeDate(str);
}
const CURRENCY_RE = /^(\$|HK\$|US\$|HKD|USD|CNY|RMB|JPY|EUR|GBP|TWD|AUD|CAD|SGD)$/i;
// Hello Expense 匯出格式（冇 header）：date(M/D/YYYY),category,amount,currency,description,tag,memo
function isHelloExpenseRow(row) {
  return row.length >= 5 &&
    normalizeDateUS(row[0]) != null &&
    amountToCents(row[2]) != null &&
    CURRENCY_RE.test((row[3] || '').trim());
}

// CSV → entries。支援：我哋自己嘅格式（有／冇 calculation 欄）、Hello Expense 匯出格式。
function csvToEntries(text) {
  const rows = parseCsv(text);
  if (!rows.length) return { entries: [], skipped: 0 };
  const header = rows[0].map(h => h.trim().toLowerCase());
  const idx = name => header.indexOf(name);
  const iDate = idx('date'), iCat = idx('category'), iDesc = idx('description'),
        iAmt = idx('amount'), iCalc = idx('calculation'), iCur = idx('currency');
  const hasHeader = iDate >= 0 && iAmt >= 0;
  const entries = [];
  let skipped = 0;
  for (let r = hasHeader ? 1 : 0; r < rows.length; r++) {
    const row = rows[r];
    const get = i => (i >= 0 && i < row.length ? row[i].trim() : '');
    let date, category, description, amountCents, calculation = '';
    if (!hasHeader && isHelloExpenseRow(row)) {
      date = normalizeDateUS(get(0));
      category = get(1) || 'Others';
      amountCents = amountToCents(get(2));
      description = [get(4), get(5), get(6)].filter(Boolean).join(' · ');
    } else if (hasHeader) {
      // 有 currency 欄嘅 header 格式當 Hello Expense，日期用 M/D/YYYY
      date = iCur >= 0 ? normalizeDateUS(get(iDate)) : normalizeDate(get(iDate));
      category = get(iCat) || 'Others';
      description = get(iDesc);
      amountCents = amountToCents(get(iAmt));
      calculation = get(iCalc);
    } else {
      // 冇 header 時按固定次序 date,category,description,amount[,calculation]
      date = normalizeDate(get(0));
      category = get(1) || 'Others';
      description = get(2);
      amountCents = amountToCents(get(3));
      calculation = get(4);
    }
    if (!date || amountCents == null) { skipped++; continue; }
    entries.push({ date, category, description, amountCents, calculation: calculation || '' });
  }
  return { entries, skipped };
}

function entryKey(e) {
  return [e.date, e.category, e.description, e.amountCents, e.calculation || ''].join('|');
}

// 防重覆匯入：現有幾多筆相同，就跳過幾多筆（檔案入面真・重覆嘅筆數仍然保留）
function dedupeImport(existing, incoming) {
  const counts = new Map();
  for (const e of existing) counts.set(entryKey(e), (counts.get(entryKey(e)) || 0) + 1);
  const fresh = [];
  let duplicates = 0;
  for (const e of incoming) {
    const k = entryKey(e);
    const n = counts.get(k) || 0;
    if (n > 0) { counts.set(k, n - 1); duplicates++; }
    else fresh.push(e);
  }
  return { fresh, duplicates };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { evalExpressionCents, centsToAmount, amountToCents, normalizeDate, normalizeDateUS, entriesToCsv, parseCsv, csvToEntries, dedupeImport, DEFAULT_CATEGORIES };
}

/* ---------- IndexedDB ---------- */
const DB_NAME = 'expense-pwa';
let dbPromise = null;
function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('entries')) db.createObjectStore('entries', { keyPath: 'id', autoIncrement: true });
        if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}
async function tx(store, mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.oncomplete = () => resolve(req && req.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}
const dbAllEntries = () => tx('entries', 'readonly', s => s.getAll());
const dbPutEntry = e => tx('entries', 'readwrite', s => s.put(e));
const dbDeleteEntry = id => tx('entries', 'readwrite', s => s.delete(id));
async function dbGetSetting(key, fallback) {
  const row = await tx('settings', 'readonly', s => s.get(key));
  return row ? row.value : fallback;
}
const dbSetSetting = (key, value) => tx('settings', 'readwrite', s => s.put({ key, value }));

/* ---------- 狀態 ---------- */
const state = {
  entries: [],
  categories: [...DEFAULT_CATEGORIES],
  targets: {},            // category -> cents
  totalTargetCents: null,
  lastExportAt: null,
  selectedCategory: null,
  expression: '',
  editingId: null,
  dayDate: todayStr(),
  month: todayStr().slice(0, 7),
  year: todayStr().slice(0, 4),
  allLimit: 100,
  pendingMissing: [],
  view: 'entry',
  navDepth: 0,
  catMonth: null,
  draft: null,
};
function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- 入帳 ---------- */
function renderChips() {
  $('category-chips').innerHTML = state.categories.map(c =>
    `<button type="button" class="chip${c === state.selectedCategory ? ' selected' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
}
function renderAmount() {
  $('amount-expr').textContent = state.expression;
  const cents = evalExpressionCents(state.expression);
  $('amount-total').textContent = formatMoney(cents ?? 0);
}
function pressKey(key) {
  const expr = state.expression;
  if (key === 'back') state.expression = expr.slice(0, -1);
  else if (key === 'clear') state.expression = '';
  else if (key === 'neg') state.expression = expr.startsWith('-') ? expr.slice(1) : '-' + expr;
  else if (key === '+' || key === '-') {
    if (!expr && key === '-') state.expression = '-';
    else if (/[+-]$/.test(expr)) state.expression = expr.slice(0, -1) + key;
    else if (expr && expr !== '-') state.expression = expr + key;
  } else if (key === '.') {
    const lastNum = expr.split(/[+-]/).pop();
    if (!lastNum.includes('.')) state.expression = expr + (lastNum === '' ? '0.' : '.');
  } else {
    state.expression = expr + key;
  }
  renderAmount();
}

function descriptionStats() {
  const map = new Map();
  for (const e of state.entries) {
    const d = (e.description || '').trim();
    if (!d) continue;
    const cur = map.get(d) || { description: d, count: 0, lastAt: 0, category: e.category };
    cur.count++;
    const at = e.updatedAt || e.createdAt || 0;
    if (at >= cur.lastAt) { cur.lastAt = at; cur.category = e.category; }
    map.set(d, cur);
  }
  return [...map.values()].sort((a, b) => b.count - a.count || b.lastAt - a.lastAt);
}
function renderSuggestions() {
  const q = $('entry-desc').value.trim().toLowerCase();
  const list = descriptionStats()
    .filter(s => !q || s.description.toLowerCase().includes(q))
    .slice(0, 12);
  const ul = $('desc-suggestions');
  if (!list.length) { ul.hidden = true; ul.innerHTML = ''; return; }
  ul.innerHTML = list.map(s =>
    `<li data-desc="${esc(s.description)}" data-cat="${esc(s.category)}"><span>${esc(s.description)}</span><span class="s-cat">${esc(s.category)}</span></li>`).join('');
  ul.hidden = false;
}
function hideSuggestions() { $('desc-suggestions').hidden = true; }

function resetEntryForm() {
  state.editingId = null;
  state.expression = '';
  $('entry-desc').value = '';
  $('entry-date').value = todayStr();
  $('entry-save').textContent = 'Save';
  $('entry-delete').hidden = true;
  $('entry-cancel').hidden = true;
  renderAmount();
}
// 開舊紀錄之前，先記低入緊嘅新紀錄草稿，返轉頭嗰陣還原
function saveDraft() {
  state.draft = {
    date: $('entry-date').value || todayStr(),
    description: $('entry-desc').value,
    category: state.selectedCategory,
    expression: state.expression,
  };
}
function restoreDraft() {
  const d = state.draft;
  state.draft = null;
  resetEntryForm();
  if (d) {
    $('entry-date').value = d.date;
    $('entry-desc').value = d.description;
    state.selectedCategory = d.category;
    state.expression = d.expression;
    renderChips(); renderAmount();
  }
}
function loadEntryForEdit(e) {
  if (state.editingId == null) saveDraft();
  if (state.view === 'entry') {
    history.pushState({ view: 'entry', editing: true }, '');
    state.navDepth++;
  }
  state.editingId = e.id;
  state.selectedCategory = e.category;
  state.expression = e.calculation || centsToAmount(e.amountCents);
  $('entry-desc').value = e.description || '';
  $('entry-date').value = e.date;
  $('entry-save').textContent = '更新';
  $('entry-delete').hidden = false;
  $('entry-cancel').hidden = false;
  renderChips(); renderAmount();
  switchView('entry');
}

async function saveEntry(ev) {
  ev.preventDefault();
  const msg = $('entry-msg');
  const cents = evalExpressionCents(state.expression);
  if (cents == null) { msg.textContent = '入咗金額先啦。'; return; }
  if (!state.selectedCategory) { msg.textContent = '揀個 category 先啦。'; return; }
  const date = $('entry-date').value || todayStr();
  const description = $('entry-desc').value.trim();
  const calculation = /[+-]/.test(state.expression.replace(/^-/, '')) ? state.expression : '';
  const now = Date.now();
  if (state.editingId != null) {
    const old = state.entries.find(e => e.id === state.editingId);
    await dbPutEntry({ ...old, date, category: state.selectedCategory, description, amountCents: cents, calculation, updatedAt: now });
    await reloadEntries();
    restoreDraft();
    msg.textContent = '已更新。';
    goBack('entry');
    return;
  } else {
    await dbPutEntry({ date, category: state.selectedCategory, description, amountCents: cents, calculation, createdAt: now, updatedAt: now });
    msg.textContent = `已入帳 ${formatMoney(cents)}。`;
  }
  await reloadEntries();
  const keepCategory = state.selectedCategory;
  resetEntryForm();
  state.selectedCategory = keepCategory;
  renderChips();
}

/* ---------- 紀錄清單／按日／按月 ---------- */
function recordHtml(e, showDate) {
  return `<li data-id="${e.id}">
    ${showDate ? `<span class="r-date">${esc(showDate === 'full' ? e.date : e.date.slice(5))}</span>` : ''}
    <span class="r-main">${esc(e.description || '（冇 description）')}
      <span class="r-cat">${esc(e.category)}</span>
      ${e.calculation ? `<span class="r-calc">${esc(e.calculation)}</span>` : ''}
    </span>
    <span class="r-amt">${formatMoney(e.amountCents)}</span>
  </li>`;
}
function sortedEntries() {
  return [...state.entries].sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0));
}
function renderHistory() {
  const list = sortedEntries().slice(0, 6);
  $('history-list').innerHTML = list.map(e => recordHtml(e, true)).join('');
  $('history-empty').hidden = list.length > 0;
  const today = todayStr();
  const total = state.entries.filter(e => e.date === today).reduce((s, e) => s + e.amountCents, 0);
  $('today-total').textContent = `今日 ${formatMoney(total)}`;
}
function renderDay() {
  $('day-date').value = state.dayDate;
  const list = sortedEntries().filter(e => e.date === state.dayDate);
  $('day-list').innerHTML = list.map(e => recordHtml(e, false)).join('');
  $('day-empty').hidden = list.length > 0;
  $('day-total').textContent = formatMoney(list.reduce((s, e) => s + e.amountCents, 0));
}
function shiftDate(dateStr, days) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function shiftMonth(monthStr, delta) {
  const [y, m] = monthStr.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
function progressHtml(spent, target) {
  if (!target) return '';
  const pct = Math.round(spent / target * 100);
  const width = Math.min(100, Math.max(0, pct));
  const remain = target - spent;
  return `<div class="bar${spent > target ? ' over' : ''}"><div style="width:${width}%"></div></div>
    <div class="cat-sub"><span>目標 ${formatMoney(target)}・已用 ${pct}%</span>
    <span>${remain >= 0 ? '剩 ' + formatMoney(remain) : '超咗 ' + formatMoney(-remain)}</span></div>`;
}
function renderPeriod(type) {
  const period = type === 'year' ? state.year : state.month;
  const mult = type === 'year' ? 12 : 1;
  if (type === 'year') $('year-input').value = state.year; else $('month-input').value = state.month;
  const inPeriod = state.entries.filter(e => e.date.startsWith(period));
  const total = inPeriod.reduce((s, e) => s + e.amountCents, 0);
  $(type + '-summary').innerHTML = `<div class="month-card">
    <div class="muted">${esc(period)} 總支出</div>
    <div class="big">${formatMoney(total)}</div>
    ${progressHtml(total, state.totalTargetCents ? state.totalTargetCents * mult : null)}
  </div>`;
  const cats = [...new Set([...state.categories, ...inPeriod.map(e => e.category)])];
  $(type + '-categories').innerHTML = cats.map(c => {
    const spent = inPeriod.filter(e => e.category === c).reduce((s, e) => s + e.amountCents, 0);
    const share = total ? Math.round(spent / total * 100) : 0;
    return `<div class="cat-row" data-period-cat="${esc(c)}" role="button" tabindex="0">
      <div class="cat-head"><span>${esc(c)} <span class="muted">›</span></span><span>${formatMoney(spent)}</span></div>
      ${progressHtml(spent, state.targets[c] ? state.targets[c] * mult : null)}
      <div class="cat-sub"><span>佔${type === 'year' ? '全年' : '當月'} ${share}%</span></div>
    </div>`;
  }).join('');
}
function renderMonth() { renderPeriod('month'); }
function renderYear() { renderPeriod('year'); }

function renderCatMonth() {
  if (!state.catMonth) return;
  const { period, category, type } = state.catMonth;
  const list = sortedEntries().filter(e => e.date.startsWith(period) && e.category === category);
  const total = list.reduce((s, e) => s + e.amountCents, 0);
  $('catmonth-back').textContent = type === 'year' ? '‹ 按年' : '‹ 按月';
  $('catmonth-title').textContent = `${period}・${category}`;
  $('catmonth-stats').innerHTML = `
    <div class="muted">${esc(period)} ${esc(category)} 總支出</div>
    <div class="big">${formatMoney(total)}</div>
    <div class="muted">${list.length} 筆，篤一筆可以改。</div>`;
  $('catmonth-list').innerHTML = list.map(e => recordHtml(e, 'full')).join('');
  $('catmonth-empty').hidden = list.length > 0;
}

/* ---------- 全部紀錄 ---------- */
function entryStats(entries) {
  if (!entries.length) return null;
  const dates = entries.map(e => e.date).sort();
  return {
    count: entries.length,
    totalCents: entries.reduce((s, e) => s + e.amountCents, 0),
    from: dates[0],
    to: dates[dates.length - 1],
  };
}
function renderAll() {
  const stats = entryStats(state.entries);
  const byYear = new Map();
  for (const e of state.entries) {
    const y = e.date.slice(0, 4);
    const cur = byYear.get(y) || { count: 0, totalCents: 0 };
    cur.count++; cur.totalCents += e.amountCents;
    byYear.set(y, cur);
  }
  $('all-stats').innerHTML = stats ? `
    <div class="muted">全部紀錄</div>
    <div class="big">${stats.count} 筆・${formatMoney(stats.totalCents)}</div>
    <div class="muted">${esc(stats.from)} 至 ${esc(stats.to)}</div>
    ${[...byYear.entries()].sort().map(([y, v]) =>
      `<div class="cat-sub"><span>${esc(y)} 年</span><span>${v.count} 筆・${formatMoney(v.totalCents)}</span></div>`).join('')}
  ` : '<div class="muted">未有任何紀錄。</div>';

  const sel = $('all-category');
  const current = sel.value;
  const cats = [...new Set([...state.categories, ...state.entries.map(e => e.category)])];
  sel.innerHTML = '<option value="">全部 category</option>' +
    cats.map(c => `<option value="${esc(c)}"${c === current ? ' selected' : ''}>${esc(c)}</option>`).join('');

  const q = $('all-search').value.trim().toLowerCase();
  const cat = sel.value;
  const filtered = sortedEntries().filter(e =>
    (!cat || e.category === cat) &&
    (!q || (e.description || '').toLowerCase().includes(q) || e.category.toLowerCase().includes(q)));
  const shown = filtered.slice(0, state.allLimit);
  $('all-list').innerHTML = shown.map(e => recordHtml(e, 'full')).join('');
  $('all-empty').hidden = filtered.length > 0;
  $('all-more').hidden = filtered.length <= shown.length;
  const fStats = entryStats(filtered);
  $('all-count').textContent = filtered.length
    ? `顯示 ${shown.length} / ${filtered.length} 筆，合共 ${formatMoney(fStats.totalCents)}。篤一筆可以改。`
    : '';
}

/* ---------- 設定 ---------- */
function renderSettings() {
  $('target-rows').innerHTML = state.categories.map(c => `
    <div class="setting-row">
      <label>${esc(c)}</label>
      <input autocomplete="off" type="number" inputmode="decimal" min="0" step="any" data-target="${esc(c)}"
        value="${state.targets[c] ? centsToAmount(state.targets[c]) : ''}" placeholder="未設定">
    </div>`).join('');
  $('total-target').value = state.totalTargetCents ? centsToAmount(state.totalTargetCents) : '';
  updateTargetCompare();
  $('category-rows').innerHTML = state.categories.map(c => `
    <div class="setting-row">
      <input autocomplete="off" type="text" data-cat-name="${esc(c)}" value="${esc(c)}" aria-label="Category 名">
      <button type="button" class="btn" data-cat-rename="${esc(c)}">改名</button>
      <button type="button" class="btn danger" data-cat-delete="${esc(c)}">刪除</button>
    </div>`).join('');
  renderBackupStatus();
}
function updateTargetCompare() {
  const sum = Object.values(state.targets).reduce((s, v) => s + (v || 0), 0);
  const parts = [];
  if (sum) parts.push(`各 category 目標加埋 ${formatMoney(sum)}`);
  if (state.totalTargetCents) parts.push(`總目標 ${formatMoney(state.totalTargetCents)}`);
  $('target-compare').textContent = parts.join('；');
}
async function saveTargets() {
  const targets = {};
  document.querySelectorAll('[data-target]').forEach(inp => {
    const cents = amountToCents(inp.value);
    if (cents && cents > 0) targets[inp.dataset.target] = cents;
  });
  state.targets = targets;
  const total = amountToCents($('total-target').value);
  state.totalTargetCents = total && total > 0 ? total : null;
  await dbSetSetting('targets', state.targets);
  await dbSetSetting('totalTargetCents', state.totalTargetCents);
  updateTargetCompare();
  $('settings-msg').textContent = '目標已儲存。';
}
async function persistCategories() {
  await dbSetSetting('categories', state.categories);
  renderChips(); renderSettings();
}
async function renameCategory(oldName, newName) {
  newName = (newName || '').trim();
  if (!newName || newName === oldName) return;
  if (state.categories.includes(newName)) { $('settings-msg').textContent = `已經有「${newName}」呢個 category。`; return; }
  state.categories = state.categories.map(c => c === oldName ? newName : c);
  if (state.targets[oldName] != null) { state.targets[newName] = state.targets[oldName]; delete state.targets[oldName]; await dbSetSetting('targets', state.targets); }
  for (const e of state.entries.filter(e => e.category === oldName)) await dbPutEntry({ ...e, category: newName });
  if (state.selectedCategory === oldName) state.selectedCategory = newName;
  await reloadEntries();
  await persistCategories();
  $('settings-msg').textContent = `已改名做「${newName}」，舊紀錄一併更新。`;
}
async function deleteCategory(name) {
  const used = state.entries.filter(e => e.category === name);
  if (used.length) {
    if (!state.categories.includes('Others') || name === 'Others') {
      $('settings-msg').textContent = `「${name}」有 ${used.length} 筆紀錄，唔可以直接刪。先改名或者將紀錄搬走。`;
      return;
    }
    if (!confirm(`「${name}」有 ${used.length} 筆紀錄，刪咗會將佢哋搬去 Others，確定？`)) return;
    for (const e of used) await dbPutEntry({ ...e, category: 'Others' });
    await reloadEntries();
  }
  state.categories = state.categories.filter(c => c !== name);
  delete state.targets[name];
  await dbSetSetting('targets', state.targets);
  if (state.selectedCategory === name) state.selectedCategory = state.categories[0] || null;
  await persistCategories();
  $('settings-msg').textContent = `已刪除「${name}」。`;
}

/* ---------- CSV 匯出入 ---------- */
function downloadCsv(filename, entries) {
  const blob = new Blob(['\uFEFF' + entriesToCsv(entries)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
async function exportCsv(scope) {
  const month = todayStr().slice(0, 7);
  const entries = scope === 'month' ? state.entries.filter(e => e.date.startsWith(month)) : state.entries;
  downloadCsv(scope === 'month' ? `expenses-${month}.csv` : `expenses-${todayStr()}.csv`, entries);
  state.lastExportAt = Date.now();
  await dbSetSetting('lastExportAt', state.lastExportAt);
  renderBackupStatus();
}
async function shareCsv(scope) {
  const month = todayStr().slice(0, 7);
  const entries = scope === 'month' ? state.entries.filter(e => e.date.startsWith(month)) : state.entries;
  const filename = scope === 'month' ? `expenses-${month}.csv` : `expenses-${todayStr()}.csv`;
  const file = new File(['\uFEFF' + entriesToCsv(entries)], filename, { type: 'text/csv' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      state.lastExportAt = Date.now();
      await dbSetSetting('lastExportAt', state.lastExportAt);
      renderBackupStatus();
      $('settings-msg').textContent = '已分享 CSV。';
    } catch (err) {
      if (err.name !== 'AbortError') $('settings-msg').textContent = '匯入失敗：' + err.message;
    }
  } else {
    downloadCsv(filename, entries);
    $('settings-msg').textContent = '呢個裝置唔支援直接分享，已改為下載 CSV。';
  }
}
function renderBackupStatus() {
  const el = $('backup-status');
  const banner = $('backup-banner');
  if (!state.entries.length) { el.textContent = ''; banner.hidden = true; return; }
  const days = state.lastExportAt ? Math.floor((Date.now() - state.lastExportAt) / 86400000) : null;
  el.textContent = days == null ? '未匯出過 CSV 備份。' :
    days === 0 ? '今日已匯出 CSV 備份。' : `上次匯出 CSV 係 ${days} 日前。`;
  const stale = days == null || days >= 30;
  banner.hidden = !stale;
  if (stale) $('backup-banner-text').textContent = days == null ? '未做過 CSV 備份，匯出一次穩陣啲。' : `已經 ${days} 日冇匯出 CSV 備份。`;
}
async function addEntries(fresh) {
  const now = Date.now();
  let addedCats = 0;
  for (const e of fresh) {
    if (!state.categories.includes(e.category)) { state.categories.push(e.category); addedCats++; }
    await dbPutEntry({ ...e, createdAt: now, updatedAt: now });
  }
  if (addedCats) await dbSetSetting('categories', state.categories);
  await reloadEntries();
  renderChips(); renderSettings();
  return addedCats;
}
function statsText(label, entries) {
  const s = entryStats(entries);
  return s ? `${label}：${s.count} 筆，合共 ${formatMoney(s.totalCents)}，${s.from} 至 ${s.to}` : `${label}：0 筆`;
}
async function importCsvFile(file) {
  const text = await file.text();
  const { entries, skipped } = csvToEntries(text);
  const { fresh, duplicates } = dedupeImport(state.entries, entries);
  const addedCats = await addEntries(fresh);
  state.pendingMissing = [];
  $('import-missing').hidden = true;
  $('verify-report').innerHTML = `<div class="month-card">
    <div><strong>匯入報告</strong>（${esc(file.name)}）</div>
    <div class="muted">${esc(statsText('檔案入面', entries))}</div>
    <div class="muted">新增 ${fresh.length} 筆，跳過重覆 ${duplicates} 筆${skipped ? `，讀唔到 ${skipped} 行` : ''}${addedCats ? `，新增 ${addedCats} 個 category` : ''}。</div>
    <div class="muted">${esc(statsText('而家資料庫全部', state.entries))}</div>
  </div>`;
  $('settings-msg').textContent = '匯入完成，詳情睇上面報告。';
}
async function verifyCsvFile(file) {
  const text = await file.text();
  const { entries, skipped } = csvToEntries(text);
  const { fresh, duplicates } = dedupeImport(state.entries, entries);
  state.pendingMissing = fresh;
  $('import-missing').hidden = fresh.length === 0;
  if (fresh.length) $('import-missing').textContent = `匯入欠缺嘅 ${fresh.length} 筆`;
  $('verify-report').innerHTML = `<div class="month-card">
    <div><strong>驗證報告</strong>（${esc(file.name)}）</div>
    <div class="muted">${esc(statsText('檔案入面', entries))}${skipped ? `，另有 ${skipped} 行讀唔到` : ''}</div>
    <div class="muted">資料庫已經有 ${duplicates} 筆，欠缺 ${fresh.length} 筆。</div>
    ${fresh.length ? `<div class="muted">${esc(statsText('欠缺嘅', fresh))}</div>` : '<div class="muted">檔案入面嘅紀錄已經全部喺資料庫入面。</div>'}
    <div class="muted">${esc(statsText('而家資料庫全部', state.entries))}</div>
  </div>`;
  $('settings-msg').textContent = '驗證完成，冇改動任何資料。';
}

/* ---------- 畫面切換同事件 ---------- */
function switchView(name, push = true) {
  // 離開入帳頁嗰陣如果開緊舊紀錄，還原返新紀錄草稿，唔好留低 edit 狀態
  if (name !== 'entry' && state.view === 'entry' && state.editingId != null) restoreDraft();
  if (push && name !== state.view) {
    history.pushState({ view: name }, '');
    state.navDepth++;
  }
  state.view = name;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === name));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
  if (name === 'day') renderDay();
  if (name === 'month') renderMonth();
  if (name === 'year') renderYear();
  if (name === 'catmonth') renderCatMonth();
  if (name === 'all') renderAll();
  if (name === 'settings') renderSettings();
  if (name === 'entry') renderHistory();
}
function goBack(fallback = 'entry') {
  if (state.navDepth > 0) history.back();
  else switchView(fallback, false);
}
async function reloadEntries() {
  state.entries = await dbAllEntries();
  renderHistory();
  if ($('view-day').classList.contains('active')) renderDay();
  if ($('view-month').classList.contains('active')) renderMonth();
  if ($('view-year').classList.contains('active')) renderYear();
  if ($('view-catmonth').classList.contains('active')) renderCatMonth();
  if ($('view-all').classList.contains('active')) renderAll();
  renderBackupStatus();
}

let deferredInstall = null;
if (typeof window !== 'undefined') window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstall = e;
  $('install-btn').hidden = false;
});

async function init() {
  history.replaceState({ view: 'entry' }, '');
  window.addEventListener('popstate', e => {
    state.navDepth = Math.max(0, state.navDepth - 1);
    if (state.editingId != null && !(e.state && e.state.editing)) restoreDraft();
    switchView((e.state && e.state.view) || 'entry', false);
  });
  state.categories = await dbGetSetting('categories', [...DEFAULT_CATEGORIES]);
  state.targets = await dbGetSetting('targets', {});
  state.totalTargetCents = await dbGetSetting('totalTargetCents', null);
  state.lastExportAt = await dbGetSetting('lastExportAt', null);
  const savedLang = await dbGetSetting('lang', 'zh-HK');
  $('lang-select').value = savedLang;
  setLang(savedLang);
  state.selectedCategory = state.categories.includes('Food') ? 'Food' : state.categories[0];
  await reloadEntries();
  resetEntryForm();
  renderChips();

  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => switchView(t.dataset.view)));
  $('category-chips').addEventListener('click', e => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.selectedCategory = btn.dataset.cat;
    renderChips();
  });
  document.querySelector('.keypad').addEventListener('click', e => {
    const btn = e.target.closest('[data-key]');
    if (btn) pressKey(btn.dataset.key);
  });
  $('entry-form').addEventListener('submit', saveEntry);
  $('entry-cancel').addEventListener('click', () => {
    restoreDraft();
    $('entry-msg').textContent = '';
    goBack('entry');
  });
  $('entry-new').addEventListener('click', () => {
    state.draft = null;
    resetEntryForm();
    $('entry-msg').textContent = '';
    $('entry-desc').focus();
  });
  $('entry-delete').addEventListener('click', async () => {
    if (state.editingId == null) return;
    if (!confirm('確定刪除呢筆紀錄？')) return;
    await dbDeleteEntry(state.editingId);
    await reloadEntries();
    restoreDraft();
    $('entry-msg').textContent = '已刪除。';
    goBack('entry');
  });

  const desc = $('entry-desc');
  desc.addEventListener('focus', renderSuggestions);
  desc.addEventListener('input', renderSuggestions);
  desc.addEventListener('blur', () => setTimeout(hideSuggestions, 150));
  $('desc-suggestions').addEventListener('mousedown', e => {
    const li = e.target.closest('li[data-desc]');
    if (!li) return;
    e.preventDefault();
    desc.value = li.dataset.desc;
    if (state.categories.includes(li.dataset.cat)) {
      state.selectedCategory = li.dataset.cat;
      renderChips();
    }
    hideSuggestions();
  });

  const onRecordClick = e => {
    const li = e.target.closest('li[data-id]');
    if (!li) return;
    const entry = state.entries.find(x => x.id === Number(li.dataset.id));
    if (entry) loadEntryForEdit(entry);
  };
  $('history-list').addEventListener('click', onRecordClick);
  $('day-list').addEventListener('click', onRecordClick);
  $('all-list').addEventListener('click', onRecordClick);
  $('all-search').addEventListener('input', () => { state.allLimit = 100; renderAll(); });
  $('all-category').addEventListener('change', () => { state.allLimit = 100; renderAll(); });
  $('all-more').addEventListener('click', () => { state.allLimit += 200; renderAll(); });
  $('history-all-link').addEventListener('click', () => switchView('all'));
  $('all-back').addEventListener('click', () => goBack('entry'));
  $('catmonth-list').addEventListener('click', onRecordClick);
  $('catmonth-back').addEventListener('click', () => goBack(state.catMonth && state.catMonth.type === 'year' ? 'year' : 'month'));
  for (const type of ['month', 'year']) {
    $(type + '-categories').addEventListener('click', e => {
      const row = e.target.closest('[data-period-cat]');
      if (!row) return;
      state.catMonth = { type, period: type === 'year' ? state.year : state.month, category: row.dataset.periodCat };
      switchView('catmonth');
    });
  }

  $('day-prev').addEventListener('click', () => { state.dayDate = shiftDate(state.dayDate, -1); renderDay(); });
  $('day-next').addEventListener('click', () => { state.dayDate = shiftDate(state.dayDate, 1); renderDay(); });
  $('day-date').addEventListener('change', e => { if (e.target.value) { state.dayDate = e.target.value; renderDay(); } });
  $('month-prev').addEventListener('click', () => { state.month = shiftMonth(state.month, -1); renderMonth(); });
  $('month-next').addEventListener('click', () => { state.month = shiftMonth(state.month, 1); renderMonth(); });
  $('month-input').addEventListener('change', e => { if (e.target.value) { state.month = e.target.value; renderMonth(); } });
  $('year-prev').addEventListener('click', () => { state.year = String(Number(state.year) - 1); renderYear(); });
  $('year-next').addEventListener('click', () => { state.year = String(Number(state.year) + 1); renderYear(); });
  $('year-input').addEventListener('change', e => { const y = e.target.value.trim(); if (/^\d{4}$/.test(y)) { state.year = y; renderYear(); } });

  $('targets-save').addEventListener('click', saveTargets);
  $('category-add').addEventListener('click', async () => {
    const name = $('new-category').value.trim();
    if (!name) return;
    if (state.categories.includes(name)) { $('settings-msg').textContent = `已經有「${name}」。`; return; }
    state.categories.push(name);
    $('new-category').value = '';
    await persistCategories();
  });
  $('category-rows').addEventListener('click', async e => {
    const renameBtn = e.target.closest('[data-cat-rename]');
    const deleteBtn = e.target.closest('[data-cat-delete]');
    if (renameBtn) {
      const input = document.querySelector(`[data-cat-name="${CSS.escape(renameBtn.dataset.catRename)}"]`);
      await renameCategory(renameBtn.dataset.catRename, input && input.value);
    } else if (deleteBtn) {
      await deleteCategory(deleteBtn.dataset.catDelete);
    }
  });

  $('export-all').addEventListener('click', () => exportCsv('all'));
  $('export-month').addEventListener('click', () => exportCsv('month'));
  $('share-all').addEventListener('click', () => shareCsv('all'));
  $('share-month').addEventListener('click', () => shareCsv('month'));
  $('lang-select').addEventListener('change', async e => {
    setLang(e.target.value);
    await dbSetSetting('lang', e.target.value);
  });
  $('backup-banner-btn').addEventListener('click', () => exportCsv('all'));
  $('import-file').addEventListener('change', async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) {
      try { await importCsvFile(file); }
      catch (err) { $('settings-msg').textContent = '匯入失敗：' + err.message; }
    }
  });
  $('verify-file').addEventListener('change', async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) {
      try { await verifyCsvFile(file); }
      catch (err) { $('settings-msg').textContent = '驗證失敗：' + err.message; }
    }
  });
  $('import-missing').addEventListener('click', async () => {
    if (!state.pendingMissing.length) return;
    const n = state.pendingMissing.length;
    await addEntries(state.pendingMissing);
    state.pendingMissing = [];
    $('import-missing').hidden = true;
    $('settings-msg').textContent = `已匯入欠缺嘅 ${n} 筆。`;
  });
  $('check-update').addEventListener('click', checkForUpdate);
  $('force-refresh').addEventListener('click', forceRefresh);
  $('update-banner-btn').addEventListener('click', () => location.reload());
  $('install-btn').addEventListener('click', async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    await deferredInstall.userChoice;
    deferredInstall = null;
    $('install-btn').hidden = true;
  });

  // 要求瀏覽器唔好自動清走資料
  if (navigator.storage && navigator.storage.persist) {
    try {
      const granted = await navigator.storage.persist();
      $('storage-status').textContent = granted
        ? '瀏覽器已俾 persistent storage，資料唔會俾自動清走。'
        : '瀏覽器未俾 persistent storage，記得定期匯出 CSV 備份。';
    } catch { /* 唔支援就算 */ }
  }
  $('app-version').textContent = APP_VERSION;
  setupServiceWorker();
}

let swRegistration = null;
let reloadOnControllerChange = false;
async function setupServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  try {
    // updateViaCache: 'none' 確保檢查更新嗰陣唔會俾 HTTP 快取呃到，以為冇新版
    swRegistration = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    const showUpdate = () => { $('update-banner').hidden = false; };
    if (swRegistration.waiting && navigator.serviceWorker.controller) showUpdate();
    swRegistration.addEventListener('updatefound', () => {
      const worker = swRegistration.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) showUpdate();
      });
    });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloadOnControllerChange) location.reload();
      else showUpdate();
    });
    // 每次開 app 同返到前景都主動檢查一次
    swRegistration.update().catch(() => {});
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && swRegistration) swRegistration.update().catch(() => {});
    });
  } catch { /* file:// 等環境冇 SW 都照用得 */ }
}
async function checkForUpdate() {
  const msg = $('update-msg');
  if (!swRegistration) { msg.textContent = '呢個環境冇 service worker，重新載入頁面就會係最新版。'; return; }
  msg.textContent = '檢查緊…';
  try {
    await swRegistration.update();
    if (swRegistration.waiting) {
      reloadOnControllerChange = true;
      swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      msg.textContent = '有新版，更新緊…';
    } else if (swRegistration.installing) {
      msg.textContent = '新版下載緊，下載完會喺上面出提示。';
    } else {
      msg.textContent = `已經係最新版（${APP_VERSION}）。如果 GitHub 啱啱更新，等一兩分鐘再檢查。`;
    }
  } catch (err) {
    msg.textContent = '檢查失敗（可能冇網絡）：' + err.message;
  }
}
async function forceRefresh() {
  if (!confirm('清除 app 快取並重新載入？\n你嘅紀錄、category 同目標會保留，唔會刪。')) return;
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.unregister()));
    }
  } catch { /* 清唔到都照 reload */ }
  const url = new URL(location.href);
  url.searchParams.set('refresh', Date.now().toString());
  location.replace(url.toString());
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    init().catch(err => { document.body.insertAdjacentHTML('beforeend', `<p style="padding:16px">啟動失敗：${esc(err.message)}</p>`); });
  });
}
