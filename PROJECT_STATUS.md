# 專案狀態與交接

| 項目 | 內容 |
| --- | --- |
| 專案 | 創傷知情情緒牌卡（60 張），供社工與青少年進行一對一會談 |
| GitHub Repository | [milkpufftw-arch/tic-emotion-cards](https://github.com/milkpufftw-arch/tic-emotion-cards) |
| 遠端保存 | 已保存於 `codex/project-handoff`。首次推送後，GitHub 的預設分支指向該分支。 |
| 目前版本 | `package.json` 為 1.0.0。版本號供程式與建置辨識 |
| 最近更新 | 2026-11-28（台灣時間） |
| 最近重要成果 | 完成 60 張牌卡與四種會談模式，建立開發、驗證與跨環境交接規範 |

## 架構與串接

- `src/App.tsx` 管理會談模式、介入、安全暫停與清除。模式切換保留當次會談狀態，清除會重新初始化各模式。
- `src/data/cards.ts` 保存牌卡資料及分區。 `src/components/` 保存共用牌卡、對話框、計時與調節互動。 `src/modes/` 實作四色報到、事件時間軸、分類與急救包。
- 使用 React、TypeScript、Vite、CSS、Lucide React、html2canvas 及本地 Noto Sans TC。套件安裝使用 npm，`package-lock.json` 鎖定依賴。
- 無應用程式外部服務、API、資料庫或環境變數。會談資料存在頁面記憶體，PNG 在本機產生並由使用者下載。

## 已完成

- 16 張身體雷達、24 張情緒狀態及 20 張調節工具牌。
- 四色電量報到、含 3D 翻牌的慢動作時間軸、方向鍵與按鈕分類、四色急救包預覽及 PNG 下載。
- 全域紅／藍區緊急介入、5 分鐘安全暫停、減少動態及一鍵清除。
- 10／30 秒計時器、感官掃描清單、4 秒 × 4 階段的方塊呼吸。

## 進行中與待辦

- 目前沒有進行中的功能開發。原有應用程式已保存為基準提交 `fc9b09b306e19dfefc94e2935bdf5d19054e26af`，管理文件另行提交在同一分支。
- 遠端 `main` 已依專案擁有者確認，以應用程式基準提交建立。管理文件由 `codex/project-handoff` 提交審查，待專案擁有者確認後合併。用 [GitHub 分支比較](https://github.com/milkpufftw-arch/tic-emotion-cards/compare/main...codex/project-handoff) 查看差異，以 `git ls-remote --symref origin HEAD refs/heads/main refs/heads/codex/project-handoff` 核對分支。
- 下一階段建議在 iPad Safari 及實際視訊分享環境走查操作，確認 PNG 下載和大型觸控目標。依走查結果再決定要納入的回歸測試。

## 安裝與驗證

1. Node.js 24、npm 11。已驗證版本為 Node.js 24.22.3、npm 11.19.1。
2. 在專案根目錄執行 `npm ci` 和 `npm run build`。開發使用 `npm run dev`，正式輸出預覽使用 `npm run preview`。
3. 使用虛構輸入逐一檢查四種模式。確認紅／藍區各顯示 5 張工具牌、安全暫停可提前返回、計時器可開始及重置、感官清單可勾選、減少動態仍可讀到呼吸步驟。完成預覽和 PNG 下載後，清除會談並重新進入各模式檢查選擇和輸入皆已清空。
4. 初版曾在 Chromium 操作驗證上述主要流程，並檢查 1440、1024、768、390 和 320 像素寬的畫面。回歸流程目前未納入儲存庫自動化測試。

## 限制與部署

- 尚未驗證實體 iPad Safari 及遠距視訊分享。瀏覽器下載的檔案須由使用者管理，清除會談不會刪除裝置上的 PNG。
- 建置產物為 `dist/`，可交由靜態網站服務。現階段無部署設定及正式網站網址。
- 在新對話接手時，先讀取 [AGENTS.md](AGENTS.md) 與 [README.md](README.md)，核對 GitHub 分支與提交，再重跑適用的驗證。
