# 專案狀態與交接

| 項目 | 內容 |
| --- | --- |
| 專案 | 創傷知情情緒牌卡（60 張），供社工與青少年進行一對一會談 |
| GitHub Repository | [milkpufftw-arch/tic-emotion-cards](https://github.com/milkpufftw-arch/tic-emotion-cards) |
| 遠端保存 | `main` 已合併初版管理文件。此輪視覺改版以 `codex/taste-visual-refresh` 分支送審。 |
| 目前版本 | `package.json` 為 1.0.0。版本號供程式與建置辨識 |
| 最近更新 | 2026-11-28（台灣時間） |
| 最近重要成果 | 完成 60 張牌卡與四種會談模式，以 Taste Skill 改版四色報到與共用介面 |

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

## 介面改版與待辦

- 初版與交接文件已由 [PR #1](https://github.com/milkpufftw-arch/tic-emotion-cards/pull/1) 合併至 `main`。
- 視覺改版以實際的四色牌面承載首頁操作，統一字級、焦點與按鈕反饋，並把身體選牌計數和強度滑桿移到清單上方。四種模式及會談資料的處理方式沿用原設計。 [GitHub 分支比較](https://github.com/milkpufftw-arch/tic-emotion-cards/compare/main...codex/taste-visual-refresh)
- Taste Skill 2.5.1 來自 [專屬工具庫索引](https://github.com/milkpufftw-arch/ccsa-codex-skills/blob/1f7d096061b4c69ec9629bd1a47a28e135636bc5/registry/design-taste-frontend.md)，上游固定版本為 `952435f63acece7d2fcb4b4d3c1786c1c43603e0`。完整套件安裝於本機 `.agents/skills/design-taste-frontend/`，其他工作環境可依索引重裝。網站只採用附 MIT 授權的按鈕動態樣式，並使用現有本地字體和牌卡資料。
- 下一階段建議在 iPad Safari 及實際視訊分享環境走查操作，確認 PNG 下載和大型觸控目標。依走查結果再決定要納入的回歸測試。

## 安裝與驗證

1. Node.js 24、npm 11。已驗證版本為 Node.js 24.22.3、npm 11.19.1。
2. 在專案根目錄執行 `npm ci` 和 `npm run build`。開發使用 `npm run dev`，正式輸出預覽使用 `npm run preview`。
3. 使用虛構輸入逐一檢查四種模式。確認紅／藍區各顯示 5 張工具牌、安全暫停可提前返回、計時器可開始及重置、感官清單可勾選、減少動態仍可讀到呼吸步驟。完成預覽和 PNG 下載後，清除會談並重新進入各模式檢查選擇和輸入皆已清空。
4. 介面改版已通過 `npm run build` 及 Chromium 四模式回歸，包含安全暫停與計時、鍵盤分類、翻牌、PNG 下載、清除紀錄與減少動態。鍵盤跳轉和焦點框已驗證，四種模式在 1440、1024、820、768、390 和 320 像素寬皆無水平溢出。回歸流程目前未納入儲存庫自動化測試。

### Taste Skill 檢查

- 獨立版面檢查在 1440、1024、820、768、390 像素寬皆無發現。
- 整體驗收結果為 `GATE: OPEN 18 (rounds used up)`，無豁免。未通過的項目為滿版首頁、區段高度和標題結構、側欄與頁首共用邊線、等高板塊、固定欄位起點、主圖與單一行動按鈕辨識、指定的首頁進場實作及展示動畫。會談介面採緊湊版面，四色操作可立即使用，保留原始低刺激設計。
- 效能檢查中，現有本地 Noto Sans TC 首頁載入 20 個字型分片，約 1.28 MiB，超過 Taste 預算。手機檢查也提示品牌圖像載入方式。測試中無版面偏移或載入失敗。

## 限制與部署

- 尚未驗證實體 iPad Safari 及遠距視訊分享。瀏覽器下載的檔案須由使用者管理，清除會談不會刪除裝置上的 PNG。
- 建置產物為 `dist/`，可交由靜態網站服務。現階段無部署設定及正式網站網址。
- 在新對話接手時，先讀取 [AGENTS.md](AGENTS.md) 與 [README.md](README.md)，核對 GitHub 分支與提交，再重跑適用的驗證。
