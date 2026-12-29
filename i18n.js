'use strict';
/* 語言切換：以廣東話原文做 key，翻譯其他語言。用戶自己嘅紀錄/category 唔會被翻譯。 */
const I18N = {
  en: {
    '記帳': 'Expenses', '入帳': 'Entry', '按日': 'Day', '按月': 'Month', '按年': 'Year', '‹ 按年': '‹ Year', '呢段時間呢個 category 冇支出。': 'No expenses in this category in this period.', '設定': 'Settings',
    '最近紀錄': 'Recent', '全部 ›': 'All ›', '未有紀錄，喺下面入第一筆啦。': 'No records yet. Add your first one below.',
    '刪除': 'Delete', '取消': 'Cancel', '更新': 'Update', '‹ 入帳': '‹ Entry', '‹ 按月': '‹ Month',
    '呢日冇支出紀錄。': 'No expenses on this day.', '呢個月呢個 category 冇支出。': 'No expenses in this category this month.',
    '全部紀錄': 'All records', '搵唔到符合嘅紀錄。': 'No matching records.', '顯示更多': 'Show more',
    '每月目標': 'Monthly targets', '總目標': 'Total target', '儲存目標': 'Save targets',
    '備份／匯出入': 'Backup / Import & export',
    'CSV 欄位：date, category, description, amount, calculation（數式喺最後，可以吉）。': 'CSV columns: date, category, description, amount, calculation (calculation last, may be empty).',
    '匯出全部 CSV': 'Export all CSV', '匯出今個月': 'Export this month', '匯出 CSV': 'Export CSV',
    '分享全部 CSV': 'Share all CSV', '分享今個月': 'Share this month',
    '匯入 CSV': 'Import CSV', '驗證 CSV（唔匯入，齋對數）': 'Verify CSV (check only, no import)',
    '匯入欠缺嘅紀錄': 'Import missing records',
    '版本／更新': 'Version / Update', '目前版本：': 'Current version: ',
    '檢查更新': 'Check for updates', '清除快取並重新載入': 'Clear cache & reload',
    '清除快取只會刪 app 程式嘅快取，唔會刪你嘅紀錄、category 同目標。更新唔到嗰陣用呢個，唔使刪 app。': 'Clearing the cache only removes the app program cache. Your records, categories and targets are kept. Use this if updating fails; no need to delete the app.',
    '安裝': 'Install', '安裝到主畫面': 'Install to home screen',
    '用 Chrome 開呢頁，撳選單入面嘅「安裝應用程式」／「加至主畫面」，之後就可以離線用。': 'Open this page in Chrome and choose "Install app" / "Add to Home screen" from the menu. Then it works offline.',
    '有新版本可以用。': 'A new version is available.', '重新載入更新': 'Reload to update',
    '新增': 'Add', '改名': 'Rename', '語言': 'Language',
    '描述（例如 Parking）': 'Description (e.g. Parking)', '儲存': 'Save', '新紀錄': 'New', '類別': 'Category', '掃單結果已填入，請核對後儲存。': 'Scan result filled in. Please check, then Save.',
    '搜尋 description／category': 'Search description / category',
    '未設定': 'Not set', '新 category 名': 'New category name', '全部 category': 'All categories',
    '未有任何紀錄。': 'No records.', '檔案入面嘅紀錄已經全部喺資料庫入面。': 'All records in the file are already in the database.',
    '入咗金額先啦。': 'Enter an amount first.', '揀個 category 先啦。': 'Pick a category first.',
    '已更新。': 'Updated.', '已刪除。': 'Deleted.', '目標已儲存。': 'Targets saved.',
    '確定刪除呢筆紀錄？': 'Delete this record?',
    '未匯出過 CSV 備份。': 'No CSV backup exported yet.', '今日已匯出 CSV 備份。': 'CSV backup exported today.',
    '未做過 CSV 備份，匯出一次穩陣啲。': 'No CSV backup yet. Export one to be safe.',
    '匯入完成，詳情睇上面報告。': 'Import complete. See the report above.',
    '驗證完成，冇改動任何資料。': 'Verification complete. Nothing was changed.',
    '檢查緊…': 'Checking…', '有新版，更新緊…': 'New version found, updating…',
    '新版下載緊，下載完會喺上面出提示。': 'Downloading the new version; you will be prompted above when ready.',
    '呢個環境冇 service worker，重新載入頁面就會係最新版。': 'No service worker in this environment; reloading gives the latest version.',
    '瀏覽器已俾 persistent storage，資料唔會俾自動清走。': 'Persistent storage granted; data will not be cleared automatically.',
    '瀏覽器未俾 persistent storage，記得定期匯出 CSV 備份。': 'Persistent storage not granted; export CSV backups regularly.',
    '（冇 description）': '(no description)', '剩 ': 'Left ', '超咗 ': 'Over by ',
    '呢個裝置唔支援直接分享，已改為下載 CSV。': 'Sharing is not supported on this device; the CSV was downloaded instead.',
    '已分享 CSV。': 'CSV shared.',
  },
  'zh-CN': {
    '記帳': '记账', '入帳': '记账', '按日': '按日', '按月': '按月', '按年': '按年', '‹ 按年': '‹ 按年', '呢段時間呢個 category 冇支出。': '这段时间这个 category 没有支出。', '設定': '设置',
    '最近紀錄': '最近记录', '全部 ›': '全部 ›', '未有紀錄，喺下面入第一筆啦。': '还没有记录，在下面记第一笔吧。',
    '刪除': '删除', '取消': '取消', '更新': '更新', '‹ 入帳': '‹ 记账', '‹ 按月': '‹ 按月',
    '呢日冇支出紀錄。': '这天没有支出记录。', '呢個月呢個 category 冇支出。': '这个月这个 category 没有支出。',
    '全部紀錄': '全部记录', '搵唔到符合嘅紀錄。': '找不到符合的记录。', '顯示更多': '显示更多',
    '每月目標': '每月目标', '總目標': '总目标', '儲存目標': '保存目标',
    '備份／匯出入': '备份／导入导出',
    'CSV 欄位：date, category, description, amount, calculation（數式喺最後，可以吉）。': 'CSV 字段：date, category, description, amount, calculation（算式在最后，可以为空）。',
    '匯出全部 CSV': '导出全部 CSV', '匯出今個月': '导出这个月', '匯出 CSV': '导出 CSV',
    '分享全部 CSV': '分享全部 CSV', '分享今個月': '分享这个月',
    '匯入 CSV': '导入 CSV', '驗證 CSV（唔匯入，齋對數）': '验证 CSV（不导入，只对数）',
    '匯入欠缺嘅紀錄': '导入缺失的记录',
    '版本／更新': '版本／更新', '目前版本：': '目前版本：',
    '檢查更新': '检查更新', '清除快取並重新載入': '清除缓存并重新加载',
    '清除快取只會刪 app 程式嘅快取，唔會刪你嘅紀錄、category 同目標。更新唔到嗰陣用呢個，唔使刪 app。': '清除缓存只会删除 app 程序的缓存，不会删除你的记录、category 和目标。更新不了时用这个，不用删 app。',
    '安裝': '安装', '安裝到主畫面': '安装到主屏幕',
    '用 Chrome 開呢頁，撳選單入面嘅「安裝應用程式」／「加至主畫面」，之後就可以離線用。': '用 Chrome 打开这页，点菜单里的「安装应用」／「添加到主屏幕」，之后就可以离线用。',
    '有新版本可以用。': '有新版本可用。', '重新載入更新': '重新加载更新',
    '新增': '新增', '改名': '改名', '語言': '语言',
    '描述（例如 Parking）': '描述（例如 Parking）', '儲存': '保存', '新紀錄': '新记录', '類別': '类别',
    '搜尋 description／category': '搜索 description／category',
    '未設定': '未设置', '新 category 名': '新 category 名', '全部 category': '全部 category',
    '未有任何紀錄。': '没有任何记录。', '檔案入面嘅紀錄已經全部喺資料庫入面。': '文件里的记录已经全部在数据库里。',
    '入咗金額先啦。': '先输入金额。', '揀個 category 先啦。': '先选一个 category。',
    '已更新。': '已更新。', '已刪除。': '已删除。', '目標已儲存。': '目标已保存。',
    '確定刪除呢筆紀錄？': '确定删除这笔记录？',
    '未匯出過 CSV 備份。': '未导出过 CSV 备份。', '今日已匯出 CSV 備份。': '今天已导出 CSV 备份。',
    '未做過 CSV 備份，匯出一次穩陣啲。': '未做过 CSV 备份，导出一次稳妥些。',
    '匯入完成，詳情睇上面報告。': '导入完成，详情看上面的报告。',
    '驗證完成，冇改動任何資料。': '验证完成，没有改动任何数据。',
    '檢查緊…': '检查中…', '有新版，更新緊…': '有新版，更新中…',
    '新版下載緊，下載完會喺上面出提示。': '新版下载中，下载完会在上面出提示。',
    '呢個環境冇 service worker，重新載入頁面就會係最新版。': '这个环境没有 service worker，重新加载页面就是最新版。',
    '瀏覽器已俾 persistent storage，資料唔會俾自動清走。': '浏览器已给予 persistent storage，数据不会被自动清走。',
    '瀏覽器未俾 persistent storage，記得定期匯出 CSV 備份。': '浏览器未给予 persistent storage，记得定期导出 CSV 备份。',
    '（冇 description）': '（无 description）', '剩 ': '剩 ', '超咗 ': '超出 ',
    '呢個裝置唔支援直接分享，已改為下載 CSV。': '这个设备不支持直接分享，已改为下载 CSV。',
    '已分享 CSV。': '已分享 CSV。',
  },
  'zh-TW': {
    '入帳': '記帳', '‹ 入帳': '‹ 記帳', '設定': '設定',
    '最近紀錄': '最近紀錄', '未有紀錄，喺下面入第一筆啦。': '尚無紀錄，在下方記第一筆吧。',
    '呢日冇支出紀錄。': '這天沒有支出紀錄。', '呢個月呢個 category 冇支出。': '這個月這個 category 沒有支出。',
    '搵唔到符合嘅紀錄。': '找不到符合的紀錄。',
    'CSV 欄位：date, category, description, amount, calculation（數式喺最後，可以吉）。': 'CSV 欄位：date, category, description, amount, calculation（算式在最後，可以為空）。',
    '匯出今個月': '匯出這個月', '分享今個月': '分享這個月',
    '驗證 CSV（唔匯入，齋對數）': '驗證 CSV（不匯入，只對數）',
    '匯入欠缺嘅紀錄': '匯入缺失的紀錄',
    '清除快取只會刪 app 程式嘅快取，唔會刪你嘅紀錄、category 同目標。更新唔到嗰陣用呢個，唔使刪 app。': '清除快取只會刪除 app 程式的快取，不會刪除你的紀錄、category 和目標。無法更新時用這個，不用刪 app。',
    '用 Chrome 開呢頁，撳選單入面嘅「安裝應用程式」／「加至主畫面」，之後就可以離線用。': '用 Chrome 開啟這頁，點選選單裡的「安裝應用程式」／「加至主畫面」，之後就可以離線使用。',
    '入咗金額先啦。': '請先輸入金額。', '揀個 category 先啦。': '請先選一個 category。',
    '未做過 CSV 備份，匯出一次穩陣啲。': '尚未做 CSV 備份，匯出一次較穩妥。',
    '匯入完成，詳情睇上面報告。': '匯入完成，詳情見上方報告。',
    '驗證完成，冇改動任何資料。': '驗證完成，沒有更動任何資料。',
    '檢查緊…': '檢查中…', '有新版，更新緊…': '有新版，更新中…',
    '新版下載緊，下載完會喺上面出提示。': '新版下載中，下載完會在上方提示。',
    '呢個環境冇 service worker，重新載入頁面就會係最新版。': '這個環境沒有 service worker，重新載入頁面就是最新版。',
    '瀏覽器已俾 persistent storage，資料唔會俾自動清走。': '瀏覽器已給予 persistent storage，資料不會被自動清除。',
    '瀏覽器未俾 persistent storage，記得定期匯出 CSV 備份。': '瀏覽器未給予 persistent storage，記得定期匯出 CSV 備份。',
    '（冇 description）': '（無 description）', '超咗 ': '超出 ',
    '呢個裝置唔支援直接分享，已改為下載 CSV。': '這個裝置不支援直接分享，已改為下載 CSV。',
    '檔案入面嘅紀錄已經全部喺資料庫入面。': '檔案裡的紀錄已全部在資料庫裡。',
    '未有任何紀錄。': '尚無任何紀錄。',
  },
};

Object.assign(I18N.en, {
  '掃單': 'Scan', '辨認中…': 'Reading…', '掃單結果': 'Receipt scan', '相片只喺手機處理': 'Photo stays on this phone',
  '填入呢筆': 'Use this', '認到嘅文字': 'Recognized text', '其他可能金額（篤嚟揀）：': 'Other possible amounts (tap to choose):',
  '搵唔到總額。影清楚啲、對正張單再試，或者手動入。': 'No total found. Take a clearer, straight-on photo, or enter it manually.',
  '呢個金額唔太肯定，請對一對張單先確認。': 'This amount is uncertain. Please check it against the receipt.',
  '好似已經有一筆相同日期、金額同 description，可能重覆。': 'A record with the same date, amount and description already exists. This may be a duplicate.',
  '（冇商戶名）': '(no merchant)', '（認唔到文字）': '(no text recognized)',
  '載入緊 OCR（第一次會耐啲）…': 'Loading OCR (first time takes longer)…',
  
});
Object.assign(I18N['zh-CN'], {
  '掃單': '扫单', '辨認中…': '识别中…', '掃單結果': '扫单结果', '相片只喺手機處理': '照片只在手机处理',
  '填入呢筆': '填入这笔', '認到嘅文字': '识别到的文字', '其他可能金額（篤嚟揀）：': '其他可能金额（点选）：',
  '搵唔到總額。影清楚啲、對正張單再試，或者手動入。': '找不到总额。拍清楚一点、对正单据再试，或手动输入。',
  '呢個金額唔太肯定，請對一對張單先確認。': '这个金额不太确定，请核对单据后确认。',
  '好似已經有一筆相同日期、金額同 description，可能重覆。': '好像已有一笔相同日期、金额和 description，可能重复。',
  '（冇商戶名）': '（无商户名）', '（認唔到文字）': '（识别不到文字）',
  '載入緊 OCR（第一次會耐啲）…': '加载 OCR 中（第一次会久一点）…',
  '掃單結果已填入，請核對後儲存。': '扫单结果已填入，请核对后保存。',
});
Object.assign(I18N['zh-TW'], {
  '掃單結果': '掃描結果', '相片只喺手機處理': '照片只在手機處理',
  '填入呢筆': '填入這筆', '認到嘅文字': '辨識到的文字', '其他可能金額（篤嚟揀）：': '其他可能金額（點選）：',
  '搵唔到總額。影清楚啲、對正張單再試，或者手動入。': '找不到總額。拍清楚一點、對正單據再試，或手動輸入。',
  '呢個金額唔太肯定，請對一對張單先確認。': '這個金額不太確定，請核對單據後確認。',
  '好似已經有一筆相同日期、金額同 description，可能重覆。': '好像已有一筆相同日期、金額和 description，可能重複。',
  '（冇商戶名）': '（無商戶名）', '（認唔到文字）': '（辨識不到文字）',
  '載入緊 OCR（第一次會耐啲）…': '載入 OCR 中（第一次會久一點）…',
  '掃單結果已填入，請核對後儲存。': '掃描結果已填入，請核對後儲存。', '儲存': '儲存', '新紀錄': '新紀錄', '類別': '類別', '描述（例如 Parking）': '描述（例如 Parking）',
});

const I18N_PATTERNS = {
  en: [
    [/^剩 (.+)$/, 'Left $1'],
    [/^超咗 (.+)$/, 'Over by $1'],
    [/^各 category 目標加埋 (.+)；總目標 (.+)$/, 'Category targets add up to $1; total target $2'],
    [/^「(.+)」有 (\d+) 筆紀錄，刪咗會將佢哋搬去 Others，確定？$/, '"$1" has $2 records. Deleting it moves them to Others. Continue?'],
    [/^「(.+)」有 (\d+) 筆紀錄，唔可以直接刪。先改名或者將紀錄搬走。$/, '"$1" has $2 records and cannot be deleted directly. Rename it or move the records first.'],
    [/^已刪除「(.+)」。$/, 'Deleted "$1".'],
    [/^已改名做「(.+)」，舊紀錄一併更新。$/, 'Renamed to "$1"; old records updated too.'],
    [/^已經有「(.+)」。$/, '"$1" already exists.'],
    [/^已經有「(.+)」呢個 category。$/, 'Category "$1" already exists.'],
    [/^啟動失敗：(.+)$/, 'Failed to start: $1'],
    [/^檔案入面：(\d+) 筆，合共 (.+)，(.+) 至 (.+)$/, 'In file: $1 records, total $2, $3 to $4'],
    [/^欠缺嘅：(\d+) 筆，合共 (.+)，(.+) 至 (.+)$/, 'Missing: $1 records, total $2, $3 to $4'],
    [/^而家資料庫全部：(\d+) 筆，合共 (.+)，(.+) 至 (.+)$/, 'Database total: $1 records, total $2, $3 to $4'],
    [/^檔案入面：0 筆$/, 'In file: 0 records'],
    [/^欠缺嘅：0 筆$/, 'Missing: 0 records'],
    [/^而家資料庫全部：0 筆$/, 'Database total: 0 records'],
    [/^今日 (.+)$/, 'Today $1'],
    [/^已入帳 (.+)。$/, 'Saved $1.'],
    [/^上次匯出 CSV 係 (\d+) 日前。$/, 'Last CSV export was $1 days ago.'],
    [/^已經 (\d+) 日冇匯出 CSV 備份。$/, 'No CSV backup for $1 days.'],
    [/^已經係最新版（(.+)）。如果 GitHub 啱啱更新，等一兩分鐘再檢查。$/, 'Already on the latest version ($1). If GitHub was just updated, wait a minute or two and check again.'],
    [/^檢查失敗（可能冇網絡）：(.+)$/, 'Check failed (maybe offline): $1'],
    [/^匯入失敗：(.+)$/, 'Import failed: $1'],
    [/^驗證失敗：(.+)$/, 'Verification failed: $1'],
    [/^已匯入欠缺嘅 (\d+) 筆。$/, 'Imported $1 missing records.'],
    [/^匯入欠缺嘅 (\d+) 筆$/, 'Import $1 missing records'],
    [/^顯示 (\d+) \/ (\d+) 筆，合共 (.+)。篤一筆可以改。$/, 'Showing $1 / $2 records, total $3. Tap one to edit.'],
    [/^各 category 目標加埋 (.+)$/, 'Category targets add up to $1'],
    [/^總目標 (.+)$/, 'Total target $1'],
    [/^(\d+) 筆・(.+)$/, '$1 records · $2'],
    [/^(\d+) 年$/, '$1'],
    [/^目標 (.+)・已用 (\d+)%$/, 'Target $1 · $2% used'],
    [/^佔當月 (\d+)%$/, '$1% of month'],
    [/^佔全年 (\d+)%$/, '$1% of year'],
    [/^(.+) 總支出$/, 'Total spending $1'],
    [/^(.+)；總目標 (.+)$/, '$1; total target $2'],
    [/^資料庫已經有 (\d+) 筆，欠缺 (\d+) 筆。$/, '$1 records already in database, $2 missing.'],
  ],
  'zh-CN': [
    [/^剩 (.+)$/, '剩 $1'],
    [/^超咗 (.+)$/, '超出 $1'],
    [/^各 category 目標加埋 (.+)；總目標 (.+)$/, '各 category 目标合计 $1；总目标 $2'],
    [/^今日 (.+)$/, '今天 $1'],
    [/^已入帳 (.+)。$/, '已记账 $1。'],
    [/^上次匯出 CSV 係 (\d+) 日前。$/, '上次导出 CSV 是 $1 天前。'],
    [/^已經 (\d+) 日冇匯出 CSV 備份。$/, '已经 $1 天没有导出 CSV 备份。'],
    [/^已經係最新版（(.+)）。如果 GitHub 啱啱更新，等一兩分鐘再檢查。$/, '已经是最新版（$1）。如果 GitHub 刚刚更新，等一两分钟再检查。'],
    [/^檢查失敗（可能冇網絡）：(.+)$/, '检查失败（可能没有网络）：$1'],
    [/^匯入失敗：(.+)$/, '导入失败：$1'],
    [/^驗證失敗：(.+)$/, '验证失败：$1'],
    [/^已匯入欠缺嘅 (\d+) 筆。$/, '已导入缺失的 $1 笔。'],
    [/^匯入欠缺嘅 (\d+) 筆$/, '导入缺失的 $1 笔'],
    [/^顯示 (\d+) \/ (\d+) 筆，合共 (.+)。篤一筆可以改。$/, '显示 $1 / $2 笔，合计 $3。点一笔可以改。'],
    [/^各 category 目標加埋 (.+)$/, '各 category 目标合计 $1'],
    [/^目標 (.+)・已用 (\d+)%$/, '目标 $1・已用 $2%'],
    [/^佔當月 (\d+)%$/, '占当月 $1%'],
    [/^佔全年 (\d+)%$/, '占全年 $1%'],
    [/^(.+) 總支出$/, '$1 总支出'],
    [/^(.+)；總目標 (.+)$/, '$1；总目标 $2'],
    [/^總目標 (.+)$/, '总目标 $1'],
    [/^(\d+) 筆・(.+)$/, '$1 笔・$2'],
  ],
  'zh-TW': [
    [/^已入帳 (.+)。$/, '已記帳 $1。'],
    [/^上次匯出 CSV 係 (\d+) 日前。$/, '上次匯出 CSV 是 $1 天前。'],
    [/^已經 (\d+) 日冇匯出 CSV 備份。$/, '已經 $1 天沒有匯出 CSV 備份。'],
    [/^已經係最新版（(.+)）。如果 GitHub 啱啱更新，等一兩分鐘再檢查。$/, '已經是最新版（$1）。如果 GitHub 剛更新，等一兩分鐘再檢查。'],
    [/^檢查失敗（可能冇網絡）：(.+)$/, '檢查失敗（可能沒有網絡）：$1'],
    [/^已匯入欠缺嘅 (\d+) 筆。$/, '已匯入缺失的 $1 筆。'],
    [/^匯入欠缺嘅 (\d+) 筆$/, '匯入缺失的 $1 筆'],
    [/^顯示 (\d+) \/ (\d+) 筆，合共 (.+)。篤一筆可以改。$/, '顯示 $1 / $2 筆，合計 $3。點按一筆可以修改。'],
    [/^各 category 目標加埋 (.+)$/, '各 category 目標合計 $1'],
    [/^佔當月 (\d+)%$/, '佔當月 $1%'],
    [/^(.+)；總目標 (.+)$/, '$1；總目標 $2'],
  ],
};

I18N_PATTERNS.en.push([/^辨認緊張單… (\d+)%$/, 'Reading receipt… $1%'], [/^掃單失敗：(.+)$/, 'Scan failed: $1']);
I18N_PATTERNS['zh-CN'].push([/^辨認緊張單… (\d+)%$/, '识别单据中… $1%'], [/^掃單失敗：(.+)$/, '扫单失败：$1']);
I18N_PATTERNS['zh-TW'].push([/^辨認緊張單… (\d+)%$/, '辨識單據中… $1%'], [/^掃單失敗：(.+)$/, '掃描失敗：$1']);

Object.assign(I18N.en, {
  '收據／賬單信／卡月結單': 'Receipt / bill letter / card statement', '到目前為止（目標按日數比例）': 'Year to date (target pro-rated by day)', '到目前為止': 'year to date',
  '相簿（手機本地 OCR）': 'Photo (on-device OCR)', '相機影相（手機本地 OCR）': 'Camera (on-device OCR)', '相機': 'Camera',
  '或者用 Google Lens 認完文字，貼返入嚟解析：': 'Or paste text recognized by Google Lens:',
  '貼上 Lens／Drive 認到嘅文字': 'Paste text from Lens / Drive',
  '解析貼上嘅文字': 'Parse pasted text', '貼咗文字先啦。': 'Paste some text first.',
  '呢張係信用卡月結單：如果消費已經逐筆記咗，入埋卡數會重覆計。': 'This is a credit card statement: if purchases are already recorded individually, adding the card payment double-counts.',
});
Object.assign(I18N['zh-CN'], {
  '收據／賬單信／卡月結單': '收据／账单信／卡月结单',
  '相簿（手機本地 OCR）': '相册（手机本地 OCR）', '相機影相（手機本地 OCR）': '相机拍照（手机本地 OCR）', '相機': '相机',
  '或者用 Google Lens 認完文字，貼返入嚟解析：': '或用 Google Lens 识别完文字，贴回来解析：',
  '貼上 Lens／Drive 認到嘅文字': '贴上 Lens／Drive 识别到的文字',
  '解析貼上嘅文字': '解析贴上的文字', '貼咗文字先啦。': '先贴上文字。',
  '呢張係信用卡月結單：如果消費已經逐筆記咗，入埋卡數會重覆計。': '这是信用卡月结单：如果消费已逐笔记录，再记卡数会重复计算。',
});
Object.assign(I18N['zh-TW'], {
  '收據／賬單信／卡月結單': '收據／帳單信／卡月結單',
  '相簿（手機本地 OCR）': '相簿（手機本地 OCR）', '相機影相（手機本地 OCR）': '相機拍照（手機本地 OCR）', '相機': '相機',
  '或者用 Google Lens 認完文字，貼返入嚟解析：': '或用 Google Lens 辨識完文字，貼回來解析：',
  '貼上 Lens／Drive 認到嘅文字': '貼上 Lens／Drive 辨識到的文字',
  '解析貼上嘅文字': '解析貼上的文字', '貼咗文字先啦。': '請先貼上文字。',
  '呢張係信用卡月結單：如果消費已經逐筆記咗，入埋卡數會重覆計。': '這是信用卡月結單：如果消費已逐筆記錄，再記卡數會重複計算。',
});
I18N_PATTERNS.en.push([/^繳款限期 (.+)$/, 'Payment due $1']);
I18N_PATTERNS['zh-CN'].push([/^繳款限期 (.+)$/, '缴款限期 $1']);

let currentLang = 'zh-HK';
function translateText(s) {
  if (currentLang === 'zh-HK') return s;
  const dict = I18N[currentLang] || {};
  if (dict[s] != null) return dict[s];
  for (const [re, rep] of (I18N_PATTERNS[currentLang] || [])) {
    if (re.test(s)) return s.replace(re, rep);
  }
  return s;
}
let applyingI18n = false;
function applyI18n(root) {
  if (applyingI18n || typeof document === 'undefined') return;
  applyingI18n = true;
  try {
    const walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const parent = node.parentElement;
      if (!parent || parent.closest('script, style, .r-main, .chip, select')) continue;
      if (node.__orig == null) node.__orig = node.nodeValue;
      else if (node.nodeValue !== node.__applied && node.nodeValue !== node.__orig) node.__orig = node.nodeValue;
      const orig = node.__orig;
      const trimmed = orig.trim();
      if (!trimmed) continue;
      const translated = translateText(trimmed);
      const next = orig.replace(trimmed, translated);
      if (node.nodeValue !== next) node.nodeValue = next;
      node.__applied = node.nodeValue;
    }
    document.querySelectorAll('[placeholder]').forEach(el => {
      if (el.__origPh == null) el.__origPh = el.getAttribute('placeholder');
      el.setAttribute('placeholder', translateText(el.__origPh));
    });
    document.documentElement.lang = currentLang;
  } finally { applyingI18n = false; }
}
function setLang(lang) {
  if (typeof document === 'undefined') { currentLang = lang; return; }
  currentLang = I18N[lang] || lang === 'zh-HK' ? lang : 'zh-HK';
  // 還原原文再翻譯，避免疊加
  document.querySelectorAll('body *').forEach(() => {});
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) if (node.__orig != null) node.nodeValue = node.__orig;
  applyI18n(document.body);
}
if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
  let timer = null;
  new MutationObserver(() => {
    if (applyingI18n || currentLang === 'zh-HK') return;
    if (timer) return; // 節流唔好重置：進度訊息密密更新嗰陣 debounce 永遠唔會行
    timer = setTimeout(() => { timer = null; applyI18n(document.body); }, 30);
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
}
if (typeof module !== 'undefined') module.exports = { I18N, translateText, setLang };
