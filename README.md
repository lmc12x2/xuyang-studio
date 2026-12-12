# XUYANG STUDIO

腳本與拍攝規劃系統 V3.1.1。正式採用 **GitHub Pages**，不使用 Netlify，不串接任何 AI API。

網站入口：https://lmc12x2.github.io/xuyang-studio/。

## 功能

- 多專案管理、複製、復原與命名版本。
- 廣告、故事、訪談、教學四種規則式腳本骨架。
- 場域照片上傳與註記，照片可綁定分鏡。
- 逐鏡安排畫面、演員動作、台詞、秒數、場地、道具、燈位與後製。
- 視覺選項庫：景別、機位、運鏡、構圖、燈光、調色、焦段、剪輯、素材與聲音。
- 全片預設、逐鏡覆寫、鏡頭鎖定與排序。
- 腳本總覽、拍攝執行順序、CSV 及 PPTX 輸出。
- 手動創作指令整理及分鏡 JSON 匯入；沒有 AI 自動生成或圖片辨識。

## 資料保存

照片與腳本保存在**目前裝置、目前瀏覽器**的 IndexedDB。使用網站不會把內容上傳至 GitHub。清除網站資料或使用無痕視窗可能失去內容，請定期下載備份。

跨裝置請使用「備份」匯出 JSON，再於另一裝置「匯入」。GitHub Pages 沒有伺服器資料庫，因此此版沒有雲端同步。也不支援兩個分頁同時編輯同一份資料。

## 部署

GitHub → Settings → Pages → Deploy from a branch → `main` → `/ (root)`。入口是根目錄 `index.html`，沒有外部套件或建置需求。公開的是系統原始碼，不是瀏覽器保存的使用者專案。

Node.js 可執行 `npm test` 檢查程式語法與備份驗證，`npm run build` 會複製網站至 `dist/index.html`。

先前的 `worker.mjs`、`migration.sql`、`hosting.json`、`preview.mjs` 是停用的伺服器方案歷史檔，GitHub Pages 不執行它們。現行網站不連接這些檔案或任何後端 API。

PptxGenJS 4.0.0 內嵌於 HTML，原始授權說明保留於套件中。

## 實際驗證（2026-12-12）

GitHub Pages 已成功部署。桌面瀏覽器已驗證六鏡 30 秒骨架、逐鏡編輯、鏡頭鎖定與解除、視覺選項套用、照片上傳與註記、照片綁定、版本快照、CSV 下載、JSON 備份還原，以及重新開啟分頁後保存腳本與照片。

PPTX 實際下載成功；以 ZIP 與 XML 檢查確認 17 張投影片與 20 個媒體檔案可解析。無 iPad 真機測試。
