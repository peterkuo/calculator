# calculator 接手紀錄

## v017 · 大按鍵與個人化（定案追溯）

只補定案依據與驗收索引，未變更產品。見 [知識庫第一層](KNOWLEDGE.md) 的 `keep-calculator` 與 [驗收範圍](../tools/test-profile.json)。相關修改先對照原例、邊界和恢復步驟。裝置能力另驗，索引不代表實機通過。


## v017 R114 儲存鍵遷移與穩定度底線修繕（基準 v016 `f1a76fb`）

- **本輪重點（`v017`）**：
  - **R114**：`app.js` 卸除舊鍵 `webCalculator.language` 與雙軌相容讀寫，統一改用 `calculator.prefs`（`schemaVersion: 1`）。
  - **R105 / R099 / R143**：`style.css` 補上全域 `[hidden] { display: none !important; }`；`personalize.js` 移除 5 處原生 `confirm()`，改用自訂 `<dialog id="confirmDialog">`（含 18 語系 `confirm` / `cancel` 鍵與 `Escape` 取消）。
  - **離線與驗證**：升版 `v017` 並重建 `offline.html`；`stability-lint` 達 0 error。
- **保留未改**：`history/v*.html` 舊封存快照與 `tools/history.mjs` archive 前綴保留以通過 `tools/history.test.mjs`。

## v016 產品評審 Top 3 修繕與體驗打磨（基準 v015 `75f6444`）

- **目前進度**：`v016` 已依 `docs/REVIEW.md` 完成全部 Top 3 高槓桿升級與關鍵 Bug 修繕、重建 `offline.html`，並通過全部自動化測試與穩定度檢查。
- **本輪重點（`v016`）**：
  - **點擊 `#screen` 一鍵複製結果 ＋ 桌面 `Ctrl/⌘+C`**：`#screen` 設為可互動按鈕（`role="button"`、`tabindex="0"`、`cursor: pointer` 與輕微 `:active` 回饋，錯誤狀態自動停用），點擊螢幕、焦點按 `Enter`/`Space` 或桌面無選取文字時按 `Ctrl/⌘+C` 皆呼叫 `copyText(calc.text)` 並透過 Top-Layer `#toast` 顯示已複製數值。
  - **頂列極簡化 ＋ `#info` 說明整理 ＋ `#erase` 安全護欄（R099）**：將低頻 `<label class="globe">`（`#language`）移入 `#info` 頂部與 `#shareApp` 並列，使主畫面頁首精簡為 `#recent`、`#palette`、`#help` 3 顆圖示；於 `#info` 補上鍵盤與螢幕複製快捷鍵說明，將 `<details id="versions">` 收置於安裝說明下方；`#erase` 改為破壞性配色並採「再按一次確認清空」（3.5 秒／關閉彈窗自動復原），免用原生 `confirm()`。
  - **公開主題分享 `?theme=<id>` ＋ `#themeGrid` / `#photoSettings` 排版與去重**：支援無害公開參數 `?theme=<id>`（僅限 `classic` 與 12 款內建主題，不寫入或覆蓋本機照片音效），使用內建主題時 `#shareApp` 自動附上 `?theme=<id>`；`#themeGrid` 改為「經典原色」橫條＋12 款材質 `3×4` 滿格；手機直向 `≤ 480px` 下 `#photoSettings` `.composition` 改上下排列並全寬顯示滑桿；移除 `#backups` 匯出重複 `confirm()` 並為匯入 `JSON.parse` 補上 `try/catch` 保護；補齊 18 語系 4 個新鍵（`copyResult`、`resultCopied`、`eraseConfirm`、`shortcuts`）。
- **怎麼測試**：
  1. `node tools/offline.mjs` → `node --test tools/verify.mjs`（22/22 PASS，含 v016 回歸驗證）。
  2. `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs calculator`（0 error, 0 warn）。
  3. `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs calculator`（5/5 gates PASS）。

## v015 R2 規範升級、R053 分享、UI 打磨與 CI（基準 v014 `b57206d`）

- **目前進度**：`v015` 已完成 R2 規範升級（對齊 `webapp-kit` `d6540e5`）、封存 `v014` 至 `history/v014.html`、重整 `offline.html`、通過全部自動化驗證與無頭 Edge CDP 煙霧測試，並準備提交推送至 `peterkuo/calculator` `main`（`webApps` 公開目錄交由協調者批次同步）。
- **本輪重點（`v015`）**：
  - **四層 `docs/KNOWLEDGE.md`**：對齊 `webapp-kit/template/docs/KNOWLEDGE.md`，保留既有憲法原則、技術真相、決策與踩坑（≤ 150 行）。
  - **防禦性前端**：`app.js` 語言偏好升級 `webCalculator.prefs`（`schemaVersion: 1`，雙寫相容舊鍵 `webCalculator.language`，損毀 JSON 安全降級不白屏）；`personalize.js` 補 `schemaVersion: 1` 驗證（相容 v012–v014 舊備份）；加入全域 `error` / `unhandledrejection` 逃生自救列 `#recovery`（忽略 `ResizeObserver loop`，提供重新載入／重設語言設定／關閉）；確認零外部執行期 CDN 依賴。
  - **系列一致性與 UI 打磨**：`:root` 補齊 `--bg`、`--surface`、`--ink`、`--accent`、`--line`、`--radius`、`--tap-min: 44px`（鍵帽文字獨立為 `--key-ink` 防碰撞）；支援 `@media (prefers-reduced-motion: reduce)`；強化 `#version` / `.by`（`#575a52`）與 `#keys .orange`（`#c44c24`）達 WCAG AA ≥ 4.5:1；深色／材質主題 `:focus-visible` 改用高對比 `currentColor`；對話框加柔和陰影、按鈕微過渡與 hover/active 回饋；`#offline` 支援窄螢幕自動換行。
  - **R053 分享按鈕（`help-top`）**：歸類為純個人即時工具，置於「？」說明頁頂端顯眼處（守住主頁 80/20 四鈕極簡）。優先呼叫 `navigator.share`，不支援時複製乾淨正式網址（不含查詢參數）並顯示 Top-Layer `popover="manual"` Toast（1.8 秒自動淡出、不擠動版面），補齊 18 語系翻譯（共 7 個新鍵：`shareApp`、`shareText`、`shareCopied`、`shareFailed`、`errorBanner`、`reloadApp`、`resetApp`）。
  - **快捷鍵與 Open Graph**：補上 `?` 開啟說明彈窗（與 `/` 除號不衝突；`Esc` 關彈窗、`Ctrl/⌘+S` 存離線單檔）；`<!-- web:head -->` 補齊 `og:type`、`og:title`、`og:description`、`og:url`、`og:image`（不污染 `offline.html`）。
  - **CI**：新增 `.github/workflows/verify.yml` 與 `tools/smoke.mjs`（靜態測試＋Playwright 桌機/手機煙霧測試＋Pages 部署後檢查）。
- **怎麼測試**：
  1. 靜態與單元測試（須於專案根目錄）：`node tools/offline.mjs` → `node --test tools/verify.mjs`（21/21 PASS，含新增 R2 合規測試）。
  2. 無頭瀏覽器煙霧測試：`node tools/smoke.mjs`（CI 使用 Playwright；本機已用 Edge CDP 驗證桌面 `1280×800`、手機直向 `390×844`、手機橫向 `844×390` 及 `offline.html` `file://`：0 錯誤、0 溢出、20 鍵與頁首按鈕均 ≥ 44px、`200 - 15 % = 170`、`?` 開說明、分享 Toast 顯示與淡出無抖動、6 款代表主題鍵帽字色無碰撞、`v014` 歷史載入、`schemaVersion` 重整還原與損毀降級、`#recovery` 自救列開關皆 PASS）。
- **已知限制與待辦**：
  - `webApps` 公開目錄版號同步待協調者統一批次處理（本輪未動 `webApps`）。
  - 待 iPhone、iPad、Android 實機測試 `navigator.share`、Toast Top-Layer、麥克風錄音、安全區與主畫面安裝更新。
  - GitHub Actions 首次執行結果待推送後於 Actions 頁確認。

## v014 四分頁個人化 ＋ 12 款照片質感實體材質（已發布 `b57206d`，基準 v013 `4f39132`）

- **目前進度**：`v014` 已完成實作、測試、Git 提交與推送至 `peterkuo/calculator` `main`（發版提交 `b57206d`，已封存 `v013`），GitHub Pages API 確認 `status: built`（2026-12-24 16:21:50Z）。Local 測試清單 `webApps.html` 已刷新為 `v014`。
- **功能摘要**：
  - 個人化視窗改為四分頁：**「主題造型｜照片｜音效｜備份」**（18 語系完整翻譯），重開調色盤自動停留在目前使用中的分頁。
  - 「主題造型」提供 **經典原色 + 12 款原創照片質感實體材質**（胡桃木、銀色金屬、黑金皮革、日式青海波、水墨山水、星空銀河、鎏金奢華、科技拉絲 3K 碳纖維、魂動烈紅、極致曜黑、懷舊老機、糖果彩虹），採方案 A（選內建主題即套用完整造型與實體 3D 鍵帽光影，不混用照片滑桿）。
  - 「照片」分頁一打開即見預覽框與操作鈕，未選照片前隱藏 `7 8 9 ×` 示意按鍵；單純瀏覽不覆蓋現有主題；切換主題保留已上傳照片不刪除，可一鍵「套用自訂照片」切回。
  - 12 張 540×960 JPEG 打包於根目錄 `textures.js`（約 1.3 MB），由 `index.html` 載入、`sw.js` 離線快取、`4417` 預覽直讀，並由 `tools/offline.mjs` 自動內嵌至 `offline.html`（約 1.46 MB）。「水墨山水」與「星空銀河」採 `cover` 貼齊底部延伸不變形。
  - 已補齊共通規範 R042（頁首純文字 `v014 by TaiOne` 與「？」說明底部 18 語系「查看 TaiOne 的其他應用程式 ↗」外連）。
- **怎麼測試**：
  1. 重建與單元測試：`node tools/offline.mjs` → `node --test tools/verify.mjs`（20/20 PASS）。
  2. 本機預覽：`node tools/preview.mjs 4186` 或透過 `webapp-kit` 的 `4417` 預覽（`http://127.0.0.1:4417/calculator/`）。
  3. 單檔離線版：直接雙擊 `offline.html`（`file://`），驗證 12 款照片質感與四分頁正常運作。
  4. 本輪已用無頭 Edge（CDP）驗證 0 錯誤、0 重複 `id`、12 張材質載入、四分頁顯隱、`inkwash`/`galaxy` 貼底比例、IndexedDB 重整還原、桌面 `1280×800`／手機直橫向佈局及 `file://` 單檔。
- **已知限制**：
  - 本機目前連線 `peterkuo.github.io:443` 逾時，導致 `publish-app.mjs` 尚未自動完成 `webApps` 公開目錄版號同步。
  - `offline.html` 因內嵌 12 張照片質感圖，體積增至約 1.46 MB（使用者已確認可接受）。
  - 區網 HTTP 預覽無法測試麥克風錄音（需於 HTTPS 正式站測試）。
- **下一步**：
  1. 待本機網路可連上 `peterkuo.github.io` 後，在 `webapp-kit` 執行 `node tools/publish-app.mjs calculator --sync` 補齊 `webApps` 公開目錄同步。
  2. 於 iPhone、iPad、Android 實機開啟正式站（https://peterkuo.github.io/calculator/）驗收 12 款材質質感、頂部安全區、直橫向佈局與主畫面安裝更新。

## v013 內建 12 款主題與 R042 署名（基準 v012 8b2bb85）

- 本輪使用者確認範圍並授權實作與 Git、GH。在「調色盤（個人化）→ 外觀」最上方加入 14 款外觀選擇格：**經典原色**、**12 款內建主題**（胡桃木、銀色金屬、黑金皮革、日式青海波、水墨山水、星空銀河、鎏金奢華、科技拉絲、魂動烈紅、極致曜黑、懷舊老機、糖果彩虹）與**自訂照片**。
- 採用使用者確認的**方案 A**：選經典原色或 12 款內建主題時直接套用調好的完整造型並隱藏照片裁切／透明度／字色控制項；僅選「自訂照片」時展開原控制項，且切換主題時保留使用者已上傳的照片與裁切設定不刪除。
- 所有 12 款內建主題皆以純 CSS 漸層與內嵌自製 SVG 實作（無外部圖檔、無 `url()`、100% 自製 MIT 授權）。「水墨山水」與「星空銀河」使用 `preserveAspectRatio="xMidYMax slice"` 貼底 `cover` 延伸，橫向／平板／桌面不變形。同步連動頂部工具列高對比字色、手機直向安全區底色與 `theme-color`。
- 補齊 18 語系翻譯，IndexedDB 與 JSON 備份新增 `theme` 欄位並向下相容 `v012` 舊備份。同步補齊共通規範 R042：頁首版號顯示不可點擊純文字 `v013 by TaiOne`，並在「？」說明底部加上 18 語系「查看 TaiOne 的其他應用程式 ↗」外連（`target="_blank" rel="noopener noreferrer"`）。
- 驗證：Node 測試 20/20 通過；Windows Edge 無頭瀏覽器（CDP）驗證 0 錯誤、0 重複 `id`、14 款外觀切換與方案 A 控制項顯隱、`inkwash`/`galaxy` 貼底比例、IndexedDB 重整還原、`200 - 15 % = 170` 運算、桌面 `1280×800`／手機直向 `390×844`／手機橫向 `844×390` 無水平溢出且 20 鍵完整可見，以及 `file://` 開啟 `offline.html` 切換主題通過。待 iPhone、iPad、Android 真機實測直橫向質感與頂部安全區。

## v012 個人化（使用者直接委託 #470，基準 v011 82fc1a8）

- 本輪已同意實作與 Git、GH，計算機先發布，清單接續單獨領批更新 18 種語言和搜尋。正式站 https://peterkuo.github.io/calculator/，main 根目錄。已核對 v011 部署 8709614798。新版的提交、部署與回條以 #470 的 link 紀錄為準。
- 主工具列增加低頻使用的調色盤，保留原來的 20 鍵定位和按鍵順序。外觀預覽拖曳取景、縮放與亮度，按鍵透明度只影響鍵面，文字另設顏色。音效用同位置示意鍵盤逐鍵設定。不開啟麥克風到按下錄音為止，最多五秒。中途關閉或切到背景就取消。清除、取代、還原和私人備份匯出前確認。
- personalize.js 使用瀏覽器原生功能。相片重繪為最長邊 2400px 的 JPEG，聲音取前五秒，22.05 kHz 單聲道 PCM。IndexedDB calculator.personal 保存同瀏覽器設定，匯入先驗證完整資料。無儲存權時限當頁使用。照片和聲音不進入網址、原始碼、統計或離線檔。別的瀏覽器、獨立主畫面或 file 模式可能需要手動匯入。計算歷史仍只在記憶體。舊版封存額外檢查資料庫名稱與版號隔離。
- 重建及測試見 README。Node 20 項通過。Windows WebKit 和 Edge 各 41 組尺寸與安全區比對 v011 鍵盤幾何，另測 18 語系、照片、調色、匯出／重設／還原、無效檔案保護、重開和離線 HTML。Edge 模擬麥克風錄音及取消、匯入 WAV、試聽、靜音、逐鍵觸發、全透明、分頁與安裝版 v011 → v012 快取隔離。Windows WebKit 未提供 Web Audio，實測顯示不支援提示。待 iPhone、iPad、Android 真機測麥克風、權限拒絕、靜音鍵、連按延遲、橫直向取景、安全區、儲存和主畫面啟動。未改共用規範。

## v009 手機橫向對齊

- 使用者確認維持右側四欄大按鍵，左側名稱、版號與三個工具盡量同列。v008 在 760px 以下強制標題換行，液晶上緣隨工具列高度變動。現在高度 550px 以下的橫向畫面用相同五列與列距排左右兩側，工具列置中對齊 AC，液晶從 7 那排延伸到最下排鍵底，含鍵帽厚度。直向、一般平板與桌面寬版沿用原布局。
- 依扣掉安全區後的左欄實際寬度調整。260px 以下版號可移到名稱下，235px 以下工具列改占兩列，液晶從第三排開始，保留至少 44px 的工具觸控區。常用數字、運算、刪除及 AC 位置不動，偶用歷史、語言與說明留在左上。左右手握持與換手舒適度仍需實機確認。
- 本輪發布沿用預覽版號 v009，包含更新說明、翻譯與測試。發布前已核對 GitHub main 及 Pages 的 v008（185b0d5），由發布工具封存該版。公開目錄由共用庫的 tools/public-directory.mjs 另行同步。沒有修改共用規範。
- Edge 模擬從 v008 升級，一般分頁重開自動更新到 v009，主畫面模式仍為 v008，從問號手動更新後才切到 v009。兩種模式皆能離線重開。
- Node 測試 20 項通過。Windows Playwright WebKit 26.5 與 Edge 159 各比對 41 組視窗與模擬安全區，20 鍵座標尺寸及直向主要區塊與 v008 樣式一致。測過觸控修正、12 位數、除零復原、歷程、說明和 18 語系切換。Edge 桌面調整視窗保留結果與焦點，Ctrl+S、Meta+S、說明下載均與 offline.html 相同，單獨斷網重開、切日文、重載及計算通過。
- 待 iPhone Safari 和主畫面實測左右旋轉、工具列收放、瀏海及底部手勢區，再驗 iPad 與 Android 手機、平板。使用者提供的是 v008 實機圖，v009 僅經模擬。

## v009 更新說明（R030）

- 「？」把更新與下載說明各自放在對應操作旁。另存目前版本不會更新主畫面版。區網 HTTP 無 Service Worker 時不顯示手動更新指示。保留既有更新機制，手機實測待確認。

## v006 依開啟方式更新

- 一般分頁在開啟或重載時自動查版，主畫面與獨立安裝版保留舊有 manual 快取，只有從說明按「檢查更新並安裝」才更新。browser 快取獨立，整批取得成功才換版。離線沿用可用快取，下載的 HTML 維持原版。此規則取代下方舊版兩種方式都手動更新的紀錄。
- 保留 version.js 與原專案的操作保護。舊版 Service Worker 尚未交接時，可能需要再開啟一次。實機待測 iPhone、iPad、Android 手機與平板，特別是主畫面與瀏覽器交替開啟。
- 本機驗證通過 Node 測試 15 項。Edge 手機尺寸模擬以先前 Git 版建立快取，再切換新版，確認一般分頁自動升級、模擬主畫面保留原版、手動更新後兩種模式均可離線重開。

### 先前紀錄

## 機身與鍵盤布局示範（v005）

- 本輪先依既有四欄按鍵與顯示窗調整版面，之後補查 [CASIO JS-20B 原廠說明](https://www.casio.com/tw/basic-calculators/product.JS-20B/)。桌上連續輸入需迅速核對讀數與運算符號。參考顯示清晰度、按鍵排列及穩定性，保留本工具原有運算邏輯、歷程與鍵盤操作，沒有套用該型號的額外功能。
- 寬視窗讓左側工具列與顯示窗合計高度對齊右側按鍵，窄視窗上下排列，直握長螢幕底部留出握持空間。Node 14 項通過。Edge 模擬觸控與桌面共 23 種尺寸，鍵盤輸入 6 × 7 後調整大小仍顯示 42，主要區塊未重疊。待 iPhone 與其餘行動裝置實機驗收。當時尚未分開兩種更新方式，現行規則見上方「依開啟方式更新」。

- 本次發布目標 v004，分支 main。已驗證 18 份安裝檔及 Edge 本機繁中預填「計算機」。Node 測試 14 項通過。 上線後核對公開目錄、正式快取與本機清單。

## 主畫面預設名稱

- 安裝名稱跟隨當前介面，包含網址指定、手動選擇與切回自動。 名稱沿用公開目錄，啟動位置不隨語言改變。
- 修改 tools/directory-names.json 或圖示後執行 node tools/offline.mjs，同步更新 home-names.js、18 份安裝檔與單檔離線版。 sw.js 快取各語系安裝檔。
- 本機共用清單已刷新。Edge 手機尺寸模擬驗證 Apple 名稱、瀏覽器解析的安裝檔、語言切換和斷網重開。另測 file:// 離線開啟。 iPhone、iPad 及 Android 的實機新增、圖示文字與啟動仍待驗證。既有圖示不保證自動改名。本次主畫面名稱更新列入 v004，沿用 https://peterkuo.github.io/webCalculator/ 的 main 根目錄部署。

## 舊版手動更新與頂端檢查（歷史紀錄）

本次列入 [webApps](https://peterkuo.github.io/webApps/) 公開目錄，README 加入回程連結。當時首次成功快取後，僅在問號內按「檢查更新並安裝」才查版。新版下次啟動生效。

Edge 模擬手機、平板直橫向與安全區，測過重開、復線不換版、更新失敗保留原版，以及安裝後斷網重開。仍需在 iPhone、iPad 的 Safari 和主畫面實測頂端清晰度及工具列伸縮，Android 手機和平板 Chrome 亦待實機確認。

更新於 2026-12-18。使用者要求沿用 webapp-kit 製作適合手機、平板的大按鍵計算機。由共用庫 tools/new.mjs 建立獨立 main 與起始範本 c3ca5c0，首次上線 v001。首次發布目標為公開的 [peterkuo/webCalculator](https://github.com/peterkuo/webCalculator)，與 webTimer 分開管理。這次沒有新增跨專案偏好。共用規則快照見 [WEBAPP-RULES.md](WEBAPP-RULES.md)。

## 目前設計

- 四欄、五列。短橫向顯示區與按鍵左右並排，平板使用較寬的機身。index.html 與 style.css 處理安全區、鍵盤焦點、觸控及對話框。app.js 繪製七段數字、顯示前一步算式、處理鍵盤及歷史回用。使用者未指定計算方式，第一版採一般按鍵式計算順序，2 + 3 × 4 得 20。
- calculator.js 使用 BigInt 分數保留中間精度。輸入最多 12 位，結果以 12 位有效數字顯示，必要時用 E 記號。超出指數 ±99 或分母超過 1000 位時提示超出範圍。加減百分比以左側數字為基準，乘除用百分數本身。再按等號沿用上一次的運算及實際右值。
- 最近 30 筆只存在當頁記憶體，AC 保留紀錄，可按時鐘圖示回用或清除，重載清空。locales.js 提供 18 語系。只用 webCalculator.language 儲存手選語言，網址 ?lang=ja 暫時優先，選自動會清除偏好。
- sw.js 依 scope 區隔安裝檔。更新時不強制重載使用中頁面。更動靜態資源記得檢查 tools/preview.mjs 和 sw.js。tools/icons.mjs 可重畫三個 PNG。
- Ctrl+S、⌘S 和問號內下載都指向 offline.html，檔名 webCalculator.html。建置自動內嵌必要腳本、樣式與 MIT 全文，排除網站安裝、快取和下載腳本。勿直接編輯成品。來源和發布前檢查見 [RIGHTS.md](RIGHTS.md)。

## 操作與發布

請在根目錄執行，開啟 [本機預覽](http://127.0.0.1:4186/)。同版修改可用新埠避開舊快取。

```sh
node tools/offline.mjs
node --test tools/verify.mjs
node tools/preview.mjs 4186
```

使用者已指定公開儲存庫 peterkuo/webCalculator 並啟用 GitHub Pages，origin 為 https://github.com/peterkuo/webCalculator.git，來源 main 根目錄，正式站為 [webCalculator](https://peterkuo.github.io/webCalculator/)。已設定英文 About、Website、README、canonical、hreflang 與 sitemap.xml 的 19 個網址。site.js 依網址的 lang 同步 canonical，離線檔不含這些標籤。

使用者明確要求發布時，在乾淨的 main 執行 `node tools/publish.mjs`，首次為 v001。比對 `git rev-parse HEAD` 與 `git ls-remote origin refs/heads/main`，用 `gh api repos/peterkuo/webCalculator/pages/builds/latest` 核對部署提交及狀態，再核對線上 version.js、機身、快取、單檔與語言。

## 統計和搜尋

- 已確認使用 webTimer 同一個 [GoatCounter 後台](https://taione.goatcounter.com/)。site.js 在正式 HTTPS 首頁與 index.html 連線時以官方統計像素記錄 /webCalculator/，標題固定為 webCalculator。選擇像素是為了避免 count.js 預設送出查詢字串。排除本機、嵌入、其他 App、離線啟動與單檔，不計按鍵和歷史。正式站發布後在後台核對 /webCalculator。
- 已為 [https://peterkuo.github.io/webCalculator/](https://peterkuo.github.io/webCalculator/) 新增 Google Search Console 網址前置字元資源，從該資源取得 HTML 標記並放入 index.html 的 web:head。v001 尚無標記。發布含標記版本後，在該資源核對擁有權、[sitemap.xml](https://peterkuo.github.io/webCalculator/sitemap.xml) 提交結果及首頁索引狀態。保留標記供後續查核。

## iPhone 頁首與驗收

- v001 的 iPhone 截圖中，狀態列下緣的文字和圖示有漸層模糊。參考 [WebKit 頂部邊緣的實測整理](https://github.com/rexdotsh/ios-pwa-top-blur)，以 CSS 讓滿版直向手機的 header 固定貼頂並延伸到兩側，設定不透明底色，沿用機身漸層、原始安全區和工具列高度。避免套用半透明狀態列。保留第一列空間，明確指定 #screen 和 #keys 所在列，避免自動排版把按鍵移到頂端。橫向與一般平板維持原有配置。
- Edge 無頭瀏覽器用 v001 與新版 CSS 比對 47 組視窗及安全區設定（頂部 0、47、62 像素）。工具列內控制項、液晶區、20 顆按鍵的座標與尺寸皆相同，按鍵中心觸控命中。單檔另驗說明、語言、紀錄回用和百分比。在本機模擬 v001 升至 v002，算式不被中斷，離線重開顯示新版且語言保留。模擬無法呈現 iOS 系統模糊層，仍需在 iPhone 從主畫面重開、確認新版後比對實際清晰度。

## 已測

- Node.js 24.20.0 的 11 項測試通過，含小數精度、連算、百分比、重複等號、邊界、錯誤、歷史、翻譯、單檔、快捷鍵、快取、主畫面檔案、網站地圖、驗證標記與統計範圍。
- Windows Edge 159.0.4402.55 無頭瀏覽器搭配 Playwright 模擬觸控。檢查 320×568、360×800、390×844、768×1024、800×1280 等直橫向尺寸及桌面 1366×768。修正短橫向說明按鈕被遮住及滑鼠切回鍵盤後 Enter 重按舊鍵。手機橫向與平板用 CSS 模擬左右 44、頂部 10、底部 34 像素預留空間。另測歷史回用與清除。
- 320×568、568×320、768×1024、1024×768 切換 18 語系，按鍵位置穩定，除零提示及說明無水平溢出。已驗手選重載、網址切換、阿拉伯文方向、切回自動。
- 模擬 Control+S、Meta+S 與實際點擊下載，三份皆與 offline.html 逐位元組相符。移到新的空目錄，在離線且沒有快取的瀏覽器環境用 file:// 開啟，驗證小數、日文切換、重載與百分比。另驗網站快取離線重載與恢復連線。本機 /webCalculator/ 模擬 v000 升級到 v001，使用中算式不中斷、語言保留、舊快取移除、其他快取保留，離線重開新版成功。

## 尚待驗收

iPhone、iPad 的 Safari 及 Android 手機、平板的 Chrome 仍需實機測試直橫向、瀏海與手勢安全區、分割視窗、主畫面安裝和離線冷啟動、重連更新、檔案開啟。另待 macOS 實體 ⌘S 及各語系母語校對。桌面模擬未涵蓋行動裝置檔案檢視器對 JavaScript 的限制。

## v010 · 直接更名

- webCalculator 移至 [calculator](https://peterkuo.github.io/calculator/)，保留 Git 歷史、舊版封存與原有偏好儲存鍵。舊圖示可能需要從新網址重新加入主畫面。後續使用新專案名稱，較早的紀錄沿用當時路徑。
