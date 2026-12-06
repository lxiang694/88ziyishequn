# Vercel Preview 失敗與正式發布檢核

本文件處理 **GitHub 程式碼檢查成功，但 Vercel Preview 部署失敗** 的情況。

## 已查證的事實（2026-12-07）

- `lxiang694/88ziyishequn` 的 PR #7 預覽部署狀態是 **failure**，詳情：
  https://vercel.com/ziyi1/healthec/4TaXaksmTjaPgZGUVcqjrMmh2TbR
- PR #7 的 GitHub 生產建置檢查成功；GitHub 的「正體中文檢查」也成功。
- 相同功能合併後，主分支 commit `54346e3906c10a213541eb6914150d1fa21c0535` 的 Vercel 正式部署狀態是 **success**，詳情：
  https://vercel.com/ziyi1/healthec/2oajnrkWpRR2inaUw2DXARFSP6kJ
- 舊 PR #4、#5、#6 也曾出現 Vercel 預覽失敗。
- **目前尚未取得 Preview Deployment 的 Vercel Build Logs 或錯誤摘要，不能確定是哪種故障**。不要把「正式成功、預覽失敗」直接歸咎於環境變數、建置錯誤或 Vercel 平台。

## 找出 Preview 失敗根因

在有權限的 Vercel 帳號中：

1. 前往 [失敗的預覽部署](https://vercel.com/ziyi1/healthec/4TaXaksmTjaPgZGUVcqjrMmh2TbR)。
2. 進入 **Deployment Details**，先查看頂部錯誤摘要；若有 **Building → Build Logs**，展開並找第一個有意義的 `Error`，不能只抄最後的 `exited with 1`。
3. 如果根本沒有 Build Logs，請先看是否在建置前就失敗，例如設定、Git 作者權限或 Integrations provisioning。這類問題在 Vercel UI 會顯示錯誤摘要。
4. 複製**錯誤碼與非機密日誌**至故障紀錄，對比同一版本的正式部署。**不要複製環境變數值、金鑰、Token、客戶個資或資料庫網址中的憑證**。
5. 依實際錯誤修復後，重新提交到功能分支，驗證新的 Vercel Preview 状態是 `success` 且預覽頁面可開啟。

排查順序（只有檢查過日誌才能確認原因）：

- **建置前失敗**：Vercel Git 連接、部署者權限、忽略建置規則、資源配置、專案限制。
- **建置階段失敗**：Vercel 專案 Framework / Root Directory / Build Command / Node 版本，依 Build Logs 修正。
- **環境差異**：Vercel **Settings → Environment Variables** 比對 Preview 與 Production 的**變數名稱和啟用環境**。常見名稱包括 `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_ROLE_KEY`、`JWT_SECRET`；不要把正式金鑰任意複製到預覽環境。預覽優先使用獨立、低權限的測試資源。
- **部署成功但網頁無法開啟**：檢查 Runtime Logs、Deployment Protection、預覽資料庫權限及網域。

Vercel 官方文件：https://vercel.com/docs/deployments/troubleshoot-a-build

## 合併前檢查（這個專案）

PR 的 `.github/workflows/pr-build-verify.yml` 現在會：

1. 執行 `npm test`；
2. 使用不含真實金鑰的 placeholder 環境執行 `npm run build`；
3. 另外針對 **PR 的最新 Head SHA**，讀取 GitHub 中 Vercel 發布的 `Vercel` Commit Status，狀態必須為 `success`。若是 `failure` / `error` / 長時間沒有狀態，`Preview deployment (Vercel)` 檢查會失敗。

**注意**：這只建立檢查，若 GitHub 允許繞過檢查，仍可以強行合併。

### 必須在 GitHub 設定強制檢查

倉庫管理員到 `Settings → Rules → Rulesets`（或 Branch protection rules）：

- 套用 `main` 分支。
- 開啟「Require a pull request before merging」。
- 開啟「Require status checks to pass before merging」。
- 指定至少三個必要檢查：
  - `Build and tests`
  - `Preview deployment (Vercel)`
  - `簡體字 / 中國用語檢查（僅原始碼）`
- 開啟「Require branches to be up to date before merging」（如團隊流程允許）。
- 禁止管理員繞過規則，並限制直接推送 `main`（若 GitHub 方案與權限允許）。

**必須實際在 GitHub 設定啟用後，才算有強制阻擋效果**。如果 Vercel Preview 仍失敗，PR 就應保持未合併，先解決原因。

## 合併後正式上線檢查

1. 比對 `main` 最新 SHA 與預期合併 SHA。
2. 確認 **該 SHA 的 Vercel Production** Commit Status 是 `success`，而不只是 GitHub 已合併。
3. 開啟正式網站做必要功能驗收（後台功能需合法登入），尤其是資料讀取、搜尋和複製。
4. 只有在 **正式部署成功且必要功能驗收完成** 後，對外說「已上線」。部署 `pending` 時只說「程式已合併、正在部署」，`failure` 時明確回報失敗。
5. 發現異常，從 Vercel Deployments 回退到上一個已知可用的 READY Production Deployment，並保留錯誤紀錄以追查。

## 保護原則

- 不在 GitHub Actions、PR 留言、文件或日誌中輸出機密環境變數。
- 不把 Preview 部署成功與正式部署成功視為同一件事。
- GitHub CI 的 placeholder build 成功 **不能證明** Vercel 的 Preview / Production 環境設定正確。
- 避免為了讓檢查變綠而關閉 Preview、忽略錯誤或繞過分支保護。
