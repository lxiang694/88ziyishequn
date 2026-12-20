# 正式網站發布流程（不使用自動預覽部署）

## 已確認的政策

依網站管理者決定，日常 PR 不需要 Vercel Preview。只在 main 自動部署正式網站。
vercel.json 保留 hnd1 區域設定，透過 "**": false 與 "main": true 關閉非 main 分支的自動部署。
Vercel 的多規則比對只要有一項為 true 就會部署。
舊分支若仍使用舊設定，應先與 main 同步；不要將舊分支上的 Preview 錯誤誤認為正式故障。

## 合併前

1. 新功能與修正使用獨立分支及 PR。
2. 確認最新 PR 的 Build and tests 及正體中文檢查皆通過。Build and tests 使用 Node.js 22 執行 npm test 與 npm run build；只使用測試用假值，不接觸正式資料庫金鑰。
3. 審核改動、資料庫遷移需求及重要功能的回歸風險。高風險的資料庫、付款、登入、出貨變更仍需獨立測試環境或人工驗證，不可用正式客戶訂單測試。
4. 只有上述條件滿足才合併至 main。日常發布不必檢查 Vercel Preview。

## 合併後

1. main push 觸發 Vercel Production 及 Production deployment verification 工作流程。
2. 工作流程依該次 main 的完整 commit SHA 查詢 Vercel 狀態。只有明確部署完成才能通過，失敗、逾時、取消或不明狀態不得當成成功。
3. 自動檢查正式商店首頁是否可開啟；首頁成功不代表後台功能已驗收。
4. 依本次改動使用合法登入及唯讀資料確認關鍵功能。若未測試後台，明確列為待驗收。
5. 只有確認該版本正式部署成功才稱已部署；功能尚未驗收時不可稱完全驗收。合併成功不等於發布成功。
6. 若部署失敗，檢視 Vercel Build Logs；若正式功能異常，評估回退至上一個已知可用的正式部署。不自動回滾資料庫。

## GitHub 分支保護（仍需倉庫管理員設定）

Settings → Rules → Rulesets：對 main 啟用 Require a pull request before merging 及 Require status checks to pass before merging。
必要檢查為 Build and tests 與「簡體字 / 中國用語檢查（僅原始碼）」。
不要將 Vercel 或 Preview deployment (Vercel) 設為 PR 必過檢查，因為已選擇停用自動預覽部署。
限制直接推送及管理員繞過規則，要求最新基底（依權限與方案設定）。
合併後的 Verify production deployment 不是合併前必過項目，應單獨查看發布結果。
未啟用分支保護前，自動測試存在但不會強制阻擋合併；操作者須主動核對。

## 歷史故障

PR #4、#5、#6、#7、#8 曾有 Vercel Preview 失敗；PR #7 正式部署及建置成功。
未取得預覽 Build Logs，故原始失敗原因仍未確認。本次依管理者決定不再使用日常自動預覽部署，而非聲稱原故障已修復。若未來重新啟用 Preview，需先檢查部署日誌及預覽環境設定。
相關追蹤：https://github.com/lxiang694/88ziyishequn/issues/9
Vercel Git 設定：https://vercel.com/docs/project-configuration/git-configuration

禁止在程式碼、日誌、PR 或文件揭露金鑰、Token 及客戶個資。
