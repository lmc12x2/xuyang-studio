# XUYANG STUDIO · Cloud Product V4 Alpha

這是針對小型影像／行銷團隊重做的雲端產品分支。核心流程：專案 → 需求 → 故事 → 分鏡 → 審稿交付。不使用 AI API，不使用 Netlify。

## 執行與建置

Node.js 22+，不需要安裝第三方 npm 套件。

```sh
npm test
npm run build
```

`studio-dist/` 是 Cloudflare Pages advanced-mode 輸出；`_worker.js` 保護所有網站與靜態檔案。它需要 ASSETS binding，並且在缺少入口密碼或簽名密鑰時拒絕開放網站。

GitHub Pages 僅保留先前的原型；此分支不自動改動現有網站。不要將正式 SaaS 或此入口保護實作誤以為能在 GitHub Pages 執行。

## 雲端設定

1. 在受控 Supabase 專案執行 `studio-schema.sql`。整份 migration 在同一個交易中，失敗應整份回滾。
2. 開啟 Email Auth 並設定正式 Site URL 與允許的重設密碼 redirect URL。
3. `studio-config.js` 只填專案 URL 與 publishable key；這些是公開客戶端設定。禁止放入 service_role key 或資料庫密碼。
4. Cloudflare Pages build command：`npm run build`，output directory：`studio-dist`。
5. 以 secret 設定 `STUDIO_ENTRY_PASSWORD`、`STUDIO_SESSION_SECRET`。簽名 secret 至少使用 32 bytes 隨機值。實際值不寫入 Git。
6. 建議在正式主機對 `/__entry` 啟用集中式速率限制；Worker 已支援可選 `ENTRY_LIMITER` binding，並有每個 isolate 的基本失敗次數限制。單一 isolate 計數不能取代跨區域防護。

正式模式腳本、客戶、版本、留言及照片都走雲端 API，沒有 localStorage 或 IndexedDB 的資料降級。sessionStorage 只保存登入 session。斷線時未送出的修改保留在當前記憶體，畫面會顯示未儲存，可以下載草稿，不會宣稱已同步。

`?preview=1` 是互動展示模式，使用虛構範例、只在記憶體運作，頂部會標示不保存。它也應部署在入口密碼保護後，不公開承載客戶資料。

## 資料安全模型

- 每份專案屬於一個團隊，所有資料表啟用 RLS。
- 專案儲存使用 RPC、版本號及資料庫 row lock，過期版本回傳 HTTP 409。
- 圖片桶保持私有，讀取以有權限帳號換取短效簽名 URL。
- 團隊邀請 token 只在建立時回傳，資料庫僅保存 hash，綁定收件信箱且七天失效。
- 團隊邀請會開放工作區所有專案；不是客戶單案審閱連結。
- 共用入口密碼只是內測閘門，不能取代帳號與資料授權。

## 狀態與驗證

11 項 Node 測試通過：故事轉分鏡、時間分配、舊稿轉換、輸入驗證、CSV 安全、專業選項、伺服器密碼及 cookie、跨站阻擋、登入 refresh、衝突回報及禁止本機專案持久化。靜態建置與 JavaScript 語法檢查通過。

尚未完成：雲端管理帳號登入、真實資料庫 migration、正式主機部署、實際跨帳號／跨裝置整合測試及新介面瀏覽器驗證。因此不能視為已可出售的完成品。

產品決策與正式驗收標準見 [PRODUCT_PLAN.md](PRODUCT_PLAN.md)。

## Cloud setup checkpoint — 2026-12-13
Supabase project `xyxhonfwmsbxaolwjojn` (Tokyo) now has the initial schema deployed: 8 tables with RLS enabled and private `studio-assets` storage. SQL checks returned false for anonymous project reads, direct authenticated project updates, client workspace reassignment, and malformed empty documents. Browser publishable key is configured; no database password or server key is included. Hosted end-to-end authentication, storage and team-isolation tests remain pending. Cloudflare login is required to continue deployment.

## Deployment and QA checkpoint — 2026-12-13
Production: https://xuyang-studio.pages.dev/ . Cloudflare Pages builds `product-cloud-v4` using `npm run build` → `studio-dist`. Administrator saved encrypted entry secrets; browser entry-password verification passed. Pages Functions fails closed. Supabase Site URL is production.

Browser preview tests passed client/project creation, guided brief, free writing into three 20-second beats, storyboard settings, comments, named versions, PPTX and CSV download. PPTX ZIP/XML validation found 13 slides; CSV had five shot records. Technical panels stay open and duration editing preserves numeric totals. Mobile DOM width was 375px with no horizontal overflow. Photo embedding requires the current renderer/CSP fix and renewed file-content verification.

Real PostgreSQL transaction tests passed workspace/project creation, revision increment, stale/null revision rejection, malformed-document rejection, viewer read/comment versus write denial, and cross-team workspace/project/comment/photo isolation. All synthetic users and records were rolled back.

Actual Studio account login, cross-device persistence, private uploads and team invitation end-to-end QA remain pending. This is an internal Alpha; see PRODUCT_PLAN.md for the commercial-readiness assessment.

## Personal idea-planning update
The brief screen now starts with a raw idea dump, explicit note categorization, one question at a time, and an outline of the user's own answers. Questions can be skipped and revisited. Outline-to-beat creation preserves existing beats and shots; it does not infer or generate story content. No AI APIs are used. Registration is deferred at the user's request. The preview remains memory-only; single-user cloud entry is not yet implemented and must not be represented as live persistence.

## Personal cloud mode (no Studio account)
The main site now uses the existing server-verified entry password and a same-origin private API. No email sign-up or app login is required. Projects, idea notes, story documents, clients, versions, comments and private images are persisted in Supabase through the Worker. The server fixes all requests to one personal workspace and never accepts a workspace/owner from the browser. Project updates use one conditional database update with a required revision; conflicting tabs get HTTP 409.

Apply `studio-personal-setup.sql`, permit the service role to access the required application tables, and store the existing Supabase backend key in the Cloudflare encrypted variable `SUPABASE_SECRET_KEY`. Never put its value in source, public config, logs, or browser storage. Server-side source is bundled into `_worker.js`; the standalone server source and SQL are excluded from public assets. Until the secret and table access are configured, persistence fails closed with an explicit unavailable message. Existing RLS policies and private storage remain enabled.

Old `?preview=1` bookmarks now open persistent mode. Disposable demonstration data is available only with `?demo=1`; this is marked as a demo and is not a fallback if cloud operations fail. Existing open preview tabs should be exported before reloading. Their memory cannot be assumed to have migrated to the cloud.

Configuration and mocked tests do not replace live save/reopen, image upload and second-tab conflict verification; those checks remain pending final connection.

## Personal cloud live verification — 2026-12-13
The owner-approved backend table permissions and Cloudflare encrypted backend key are configured. Production has been deployed and tested in the browser without Studio signup or account login. Entry-password locking remains enabled.

Live tests passed: project creation; raw ideas and note cards saved then read from a new tab; story/shot save; private PNG upload, caption and shot association surviving a new tab; named version readback; stale-tab HTTP 409 with downloadable draft and reload-latest recovery; copied project with independent image identity and preserved caption; cloud PPTX export containing the actual PNG; lock/unlock preserving projects; and direct private image access denied while locked. The old `?preview=1` URL also enters persistent mode.

Synthetic QA projects and their copies were archived, preserving recovery. The permanent empty project `我的第一個故事` is ready. These tests confirm the personal cloud workflow, not complete commercial SaaS readiness or data durability guarantees. No AI API is integrated.
