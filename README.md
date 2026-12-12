# XUYANG STUDIO

專業影視創作工作站 V3。保留原有 82 項視覺選項、場域照片與註記、逐鏡設定、全片預設、腳本版本、復原、備份／匯入與 PPTX 輸出。不串接任何 AI API；指令工作台僅產生文字，需手動使用。

## 專案結構

- `index.html`：自包含前端，內含 PptxGenJS。
- `worker.mjs`：同源 API、身份檢查、輸入驗證與版本衝突保護。
- `migration.sql`：D1 schema；發布使用 `dist/drizzle/0000_studio.sql`（build 產生）。
- `build.mjs`：建立 `dist/server/index.js`。
- `preview.mjs`：開發用本機伺服器，使用 Node SQLite；模擬身份僅存在於此檔，絕不打包到正式 Worker。
- `state.test.mjs`：持久化、身份隔離、並行版本衝突、跨站防護與語法測試。

## 執行

Node 26：`npm test`、`npm run build`、`npm run dev`。沒有第三方套件安裝需求。

## 部署設定

Sites owner-private，D1 binding `DB`、R2 binding `BUCKET`。`studio_state` 表只保存版本與物件索引，完整專案（含照片）存放 R2。API 以平台身份 header 隔離每個使用者。不得將未加額外身份驗證的 API 部署到不提供可信平台身份的公開主機。

先套用 migration，再發布 `dist/server/index.js`。`hosting.json` 的 project_id 必須與部署目的專案一致。

雲端 API 每份資料上限 25 MB。衝突時停止自動上傳，先備份本機再重新整理，避免覆蓋另一裝置資料。本機 localStorage 備份受瀏覽器容量限制；大圖片專案應下載備份。同步採整份工作區，適用單人跨裝置使用，並非多人即時協作。

## 驗證狀態

2026-12-12：4 項 Node 測試通過，Worker ESM 驗證通過。尚未完成正式部署、瀏覽器完整操作與 iPad 真機測試。部署推送目前受執行環境網路限制，不能將建立 Site 視為已上線。

修正：將與瀏覽器 window.top 同名的全域函式改名，並把應用程式隔離至 IIFE；加入載入錯誤顯示，避免錯誤只留下空白畫面。
