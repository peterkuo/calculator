# calculator 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 先查 README.md、docs/HANDOFF.md、docs/RIGHTS.md 和 Git 工作區。保留既有修改。新偏好依共用流程維護，不在多個專案重複改寫。
- 修改後執行 `node tools/offline.mjs`、`node --test tools/verify.mjs` 及產品測試，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。按階段本機存檔。
- 收到明確「存檔並發布」才依共用流程發布。確認該 App 的 GitHub 目的地、隱私、授權與 Pages 設定，乾淨的 main 使用 `node tools/publish.mjs`，不可跳過版本更新。另行等待 Pages 部署並核對線上版號及離線檔。

## 本專案特有需求

- calculator 是手機與平板大按鍵計算機。保留四欄按鍵、短橫向左右分區、鍵盤操作、18 語系與單檔離線使用。
- 目前採按鍵順序運算。調整 calculator.js 時一併核對小數、百分比、連按等號、錯誤復原與計算紀錄測試。保留計算內容僅存於當頁的隱私設計。
- 變更畫面後，檢查手機和平板直橫向、瀏海與手勢安全區、長數字、語系切換及對話框。模擬和實機結果分開記錄。


維護「大按鍵與個人化」前、送驗與交付前，先讀 [知識庫第一層](docs/KNOWLEDGE.md) 的 `keep-calculator` 及原決議。依 [驗收索引](tools/test-profile.json) 與前版獨立封存比對。缺件、衝突或改變真人取捨時，暫停相關自動改寫及放行，保留原始證據。 執行 `node --test tests/constitution.test.mjs`。指紋異動須核對前一份獨立封存與取代授權，不得為使測試通過而重建。
