# calculator 專案知識庫

> 最後壓縮日期：2026-12-25
> 本檔為 `calculator` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- （目前無衝突；`webApps` 公開目錄同步待網路恢復與協調者批次處理。）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 定案索引 keep-calculator

**大按鍵與個人化**　四欄共 20 鍵。保留 12 種主題、自選照片、背景透明度和按鍵聲，切換外觀不打斷算式。

回測方式　按 12＋3＝，確認 15。換背景、調透明度後按鍵仍完整可辨，運算紀錄只留當頁。

依據為本層原有決議與交接。歷史對照 v013（4f391327d82145b893c5a00898709cb90b5c544e），僅作相關行為參考。v017 核對。回測方式是驗證建議，不能推定真人核准整版。

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 手機、平板與桌面皆順手的大按鍵計算機：開即算、零帳號、零伺服器運算、零外部 CDN、支援 18 語系與單檔離線保存。

### 🏛️ 不可動憲法原則
- 維持四欄 20 鍵大按鍵布局、短橫向左右分區、按鍵順序運算（BigInt 分數精度）、鍵盤操作、18 語系與單檔離線（`offline.html`）。
- 計算內容與歷史紀錄僅存當頁記憶體；自訂照片與音效僅存本機 IndexedDB（`calculator.personal`），絕不進入網址、統計或離線檔。
- 內建主題的實體材質必須是**真實照片質感＋立體鍵帽光影**，禁止只用平面純色漸層充數（尤其金屬／黃金／皮革）。
- 風景類主題（水墨山水、星空銀河）必須採 `background-size: cover` 貼齊底部延伸，橫向、平板與桌面寬版皆不得拉伸變形。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `v014` 既定偏好（摘要，非逐字引述）：個人化「主題造型」採方案 A，選經典原色或 12 款內建主題直接套用完整造型，不混用照片滑桿；接受 `offline.html` 約 1.46 MB 體積以換取 12 張照片質感離線零閃爍。
- `2026-12-25`（R2 委任授權）：全面升級最新 `webapp-kit` 規範（`d6540e5`）、打磨 UI／互動、實作 R053 分享、補齊 CI、封存 `v014` 並發布 `v015`。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

> 專門用白話記錄「AI 知道、但真人未必清楚」的平台限制、隱藏假設、技術取捨代價與未來升級選項，供使用者隨時據以下決定。

- `2026-12-24`｜`textures.js` 打包取捨｜12 張 540×960 JPEG Base64 約 1.3 MB，使 `offline.html` 約 1.46 MB；換取切換主題 0 延遲無閃爍、離線單檔完整含材質及 `4417` 預覽直讀。｜若未來嫌單檔過大，可改 WebP 或拆成可選材質包。
- `2026-12-25`｜R053 分享鍵放在「？」頂端（`help-top`）｜計算機屬純個人即時工具，且手機直向頁首已緊湊放置 4 顆控制鍵；放進「？」頂端可守住 80/20 極簡與 44px 觸控區，同時不漏分享入口（離線版也可用，固定分享正式網址）。｜維持現況。
- `2026-12-25`｜`history.mjs` 嚴格儲存隔離正則｜封存工具只自動改寫 `indexedDB.open('calculator.personal', 1)` 與 `localStorage.{getItem,setItem,removeItem}(...)`；程式與註解若出現其他裸字 `localStorage`、`indexedDB` 或 `fetch` 會阻擋封存與測試。｜因此自救列「重設設定」只清語言偏好鍵，不動 IndexedDB 照片／音效。
- `2026-12-25`｜雙軌 Service Worker 快取與麥克風限制｜一般瀏覽器分頁啟動自動查版（`browser`），主畫面安裝版保留舊版手動更新（`manual`）；麥克風錄音僅 HTTPS 正式站可用，區網 HTTP 預覽無法測試。｜實機驗收須在正式站執行。
- `2026-12-25`｜CSS `--ink` 與鍵帽文字碰撞防護｜全系列 Design Tokens 要求 `:root` 定義 `--ink`，但原專案用 `--ink` 覆寫自訂照片鍵面字色，若直接加上會覆蓋所有深色／橘色鍵白字！已將鍵面字色更名為 `--key-ink`，徹底隔離。｜新增主題時一律使用 `--default-ink`。
- `2026-12-25`｜隱私統計邊界｜僅在 `https://peterkuo.github.io/calculator/` 線上非內嵌開啟時發送 1 筆固定路徑 GoatCounter 像素，不傳算式、按鍵、歷史或網址參數；本機、離線單檔與封存版完全零請求。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `v014`｜個人化四分頁架構｜拆為「主題造型｜照片｜音效｜備份」，避免照片藏在主題下方找不到；未選照片前隱藏 `7 8 9 ×` 示意鍵；切主題保留照片不刪。
- `v014`｜12 款主題與商標避險｜胡桃木、銀色金屬、黑金皮革、日式青海波、水墨山水、星空銀河、鎏金奢華、科技拉絲、魂動烈紅、極致曜黑、懷舊老機、糖果彩虹（公開版避開商標改名 `Pastel Rainbow`）。
- `v013`｜R042 署名｜頁首純文字 `v015 by TaiOne`；「？」底部 18 語系「查看 TaiOne 的其他應用程式 ↗」外連（`tools/verify.mjs` 與 `tools/history.mjs` 僅放行此 `#moreApps` 外連）。
- `v015`｜R2 防禦性前端與微互動契約｜語言偏好升級為 `webCalculator.prefs`（`schemaVersion: 1`，讀取相容舊鍵 `webCalculator.language` 且損毀 JSON 安全降級）；`personalize.js` 加入 `schemaVersion: 1`（相容 v012–v014 備份）；全域 `error` / `unhandledrejection` 顯示低調自救列（忽略無害 `ResizeObserver loop`）；複製成功 Toast 用 Top-Layer `popover="manual"`（含 fallback）確保蓋在 `<dialog>` 上且不擠動版面，1.8 秒淡出；`?` 開說明、`Esc` 關彈窗、`Ctrl/⌘+S` 下載離線檔；對比強化（`#version` `#575a52`、橘鍵 `#c44c24` 達 WCAG AA ≥ 4.5:1）、支援 `prefers-reduced-motion: reduce`、補齊 Open Graph（僅 `web:head`，不污染離線檔）與 GitHub Actions CI（`verify.yml` + `tools/smoke.mjs`）。

### 踩坑與解法（防重踩）
- **`4417` 共用清單白名單**：`catalog.mjs` 不放行 `textures/*.jpg`，新增根目錄檔（如 `textures.js`）須在 `webapp-kit` 執行 `node tools/catalog.mjs --refresh`。
- **`style.css` 禁用 `url(`**：`tools/verify.mjs` 強制禁止，材質圖一律由 JS 動態套用 `.paper` 的 `backgroundImage`。
- **`node --test tools/verify.mjs` 須在專案根目錄執行**：測試採相對路徑讀檔。
- **Top-Layer `<dialog>` 會遮住一般 `position: fixed` Toast**：須使用 `popover="manual"`（不支援時改掛進目前開啟的 `<dialog>`）才能讓 Toast 正確浮在說明彈窗上方。
- **Windows 無頭 Edge CDP 啟動**：不靠 stderr 解析 port，改用 `net` 找空埠＋`--remote-debugging-port=<port>`＋輪詢 `/json/version` 最穩。
- **Git 作者設定**：本機無全域 `user.name`/`user.email`，提交時沿用原庫作者以 `-c` 傳入，不改全域設定。
- **`tools/smoke.mjs` 不可 import `tools/preview.mjs`**：因 `preview.mjs` 被 import 時會直接啟動 HTTP server。

## 📥 第四層：近期討論收件區（待壓縮）

- `2026-12-25`｜`v015` 完成 R2 規範升級、R053 分享、UI 打磨、CI 與 `v014` 封存並推送。
- **[待辦]** 協調者批次同步 `webApps` 公開目錄版號與本機 `4417` 清單。
- **[待實機]** iPhone / iPad / Android 實機驗收 `v015` 分享選單（`navigator.share`）、Toast 層級、安全區與麥克風錄音。


## 領域與參考關係

```knowledge-links
{"app":"calculator","domain":"算術計算","families":[],"links":[]}
```
