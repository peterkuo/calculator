# calculator 素材與授權

2026-12-22 v012 的調色盤、相片選取圖示、樣式、翻譯與程式為本專案自製，沿用 TaiOne 的 MIT 授權，沒有新增套件、外部服務或內附影音。相片和音效由使用者選取或錄製，權利仍屬原權利人，未納入公開程式或離線 HTML。僅在使用者匯出設定時寫入私人備份，匯出前提示分享風險。

2026-12-18 核對本機來源。產品名稱為 webCalculator。TaiOne 僅作個人筆名與純文字作者署名，寄語保留在英文 README 與 18 語系說明中。

| 內容與來源 | 權利人與授權 | 修改與散布條件 | 聲明位置 |
| --- | --- | --- | --- |
| 本機 webapp-kit 的共用程式、通用翻譯、工作規則與工具 | TaiOne，MIT | 依專案修改範本與測試，散布與商用時保留聲明與授權全文 | LICENSE、offline.html |
| 本專案計算核心、介面、說明、翻譯、SVG 圖示與七段數字 | TaiOne，MIT | 本次製作，與程式一起散布，保留同一聲明與全文 | LICENSE、offline.html |
| tools/icons.mjs 以幾何形狀繪製的 180、192、512 PNG | TaiOne，MIT | 以 Node 內建 zlib 編碼，與程式使用同一授權 | LICENSE、offline.html |
| 系統字型 | 各裝置字型權利人 | 只由 CSS 呼叫，未附字型檔 | 無打包 |

核心計算與單檔不需第三方執行套件、外部素材或網路服務。Playwright 和 Edge 僅用於本機驗收。計算內容不傳送或長期保存。手動語言保存在本機，網站離線資源存於瀏覽器快取。

## 2026-12-18 發布前核對

- [智慧局商標檢索系統](https://cloud.tipo.gov.tw/S282/S282WV1/)以 webCalculator 文字近似檢索，13 筆結果未見同名。依註冊號查得「TaiOne設計字」02553111（009、020 類，專用期限至 2036-08-15）及 02520391（042 類，至 2036-03-15）。涉及軟體相關類別，維持作者純文字署名，不採用他人圖樣、產品冠名或背書。檢索有地域和時間限制，無法排除所有風險。
- 核對 [MIT 全文](https://opensource.org/license/mit)及專案 LICENSE。自製圖示與數字，同一授權隨單檔散布。
- 本站是免費靜態工具，沒有交易或使用者帳號。已核對 [GitHub Pages 使用限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)，README 揭露 [Pages 為安全目的記錄 IP](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection)。新增服務前另核對條款與隱私告知。

## 2026-12-18 網站統計與搜尋

- [GoatCounter 統計像素](https://www.goatcounter.com/help/pixel)採用官方 /count 介面，已核對[使用條款](https://www.goatcounter.com/help/terms)與[隱私說明](https://www.goatcounter.com/help/privacy)。僅正式站在線時發出瀏覽請求，固定路徑與標題，附防快取亂數，Referer 限來源網域。服務端會收到一般連線資訊，不傳算式、歷史或頁面查詢參數。未散布第三方程式碼。英文 README 已揭露用途。
- [Google Search Console](https://support.google.com/webmasters/answer/9008080)使用首頁靜態公開標記驗證網址前置字元，不載入 Google 分析腳本。單檔不含驗證與統計功能。
