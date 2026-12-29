# 記帳 PWA

自用記帳，取代 Hello Expense。資料存喺手機瀏覽器嘅 IndexedDB，唔經任何 server；
CSV 匯出係備份。

## 功能
- 快速入帳：日期、description（有 history 建議，連上次 category）、category、自訂數字鍵盤連計數機
- 掃單 OCR（試版）：影收據／賬單信／信用卡月結單相，喺手機本地用 Tesseract.js 認總額、日期（賬單用繳款限期）、商戶／發卡機構；亦可貼上 Google Lens 認到嘅文字解析，填入草稿俾用戶確認先入帳；相片唔出裝置，第一次掃單要下載 OCR 檔案（約 8MB），之後離線用得
- 預設 category：Education、Entertainment、Food、Give、Health、Others、Travel（可改）
- 計數式保留（例如 30+45+60），退款用負數，唔記收入、冇定期支出
- 按日睇支出；按月睇總支出同每個 category 對每月目標嘅進度，篤 category 睇嗰個月明細，再篤一筆 edit
- Android back 掣返上一頁，唔肯定就返入帳主頁
- 篤入帳頁「最近紀錄」去全部歷史頁（總筆數／總額／日期範圍／逐年統計），可搜尋、按 category 篩選，篤一筆改舊紀錄
- 匯入／驗證支援 Hello Expense 匯出嘅 CSV 格式（冇 header、M/D/YYYY 日期、金額後有貨幣欄）
- 設定入面可以「驗證 CSV」：唔匯入，齋對數，話你知檔案有幾多筆、資料庫已有幾多、欠幾多，欠嘅可以一鍵補匯入
- CSV 匯出／匯入，欄位固定：`date,category,description,amount,calculation`
  （calculation 最後一欄、可空；舊格式冇呢欄都匯入得到；重覆匯入同一檔案唔會變雙倍）
- 30 日冇匯出會提你備份
- Responsive：細手機、橫屏、平板、電腦都用得；深色模式跟系統

## 安裝（要 HTTPS 先裝到做 PWA）
將成個 `app/` 資料夾放上任何靜態 HTTPS hosting，例如：
- GitHub Pages（免費）
- Cloudflare Pages（免費）
- Netlify Drop（拖放上傳）

然後用 Android Chrome 開條 link → 選單「安裝應用程式」／「加至主畫面」。
裝好之後離線都開到，資料喺手機入面。

## 換手機
1. 舊手機：設定 → 匯出全部 CSV，抄去電腦／新手機
2. 新手機：開返個 PWA link，安裝，設定 → 匯入 CSV
3. Category 同目標要喺新手機重新設定一次（CSV 只包交易紀錄）

## 改版
改完 `app.js`／`styles.css` 等檔案之後，將 `sw.js` 入面 `VERSION` 同
`app.js` 入面 `APP_VERSION` 一齊加一，重新上傳。用戶資料喺 IndexedDB，唔受影響。
App 設定頁會顯示目前版本，有「檢查更新」同「清除快取並重新載入」
（只刪程式快取，保留紀錄），更新唔到嗰陣用，唔使刪 app。

## 檔案
- `index.html`、`styles.css`、`app.js`、`i18n.js` — app 本體（冇用 framework）
- `ocr/` — Tesseract.js 7.0.0 + core 7.0.0 + 繁體中文／英文語言包（best_int），全部自帶，唔靠 CDN；license 喺 `ocr/LICENSE-*`
- `manifest.webmanifest`、`sw.js`、`icons/` — 安裝同離線
