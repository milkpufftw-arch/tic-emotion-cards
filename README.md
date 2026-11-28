# 創傷知情情緒牌卡

這是一套供一線社工與青少年進行一對一會談的繁體中文互動網頁，適合在筆電或平板使用，也可透過視訊分享畫面。全套 60 張牌卡包含 16 張身體雷達卡、24 張情緒狀態卡及 20 張調節工具卡。

## 會談模式

- **四色電量報到**。在首頁即可點選四色牌面。選擇身體雷達卡後，說明和強度滑桿會出現在牌卡列表上方。紅、黃、藍區會顯示對應的調節工具。
- **慢動作時間軸排牌板**。可記錄事件、安排身體及情緒卡、調整情緒強度並翻看保護功能，再加入調節工具。
- **30 秒直覺分類遊戲**。從情緒牌或調節牌選一組，使用點擊或左、下、右方向鍵分類。結果頁保留最常發生或最有用的牌。
- **專屬四色急救包**。每區可挑選調節牌並寫下自訂方法，預覽後可下載直式 PNG。

頁首提供紅／藍區緊急介入、5 分鐘安全暫停、減少動態與清除紀錄。內建 10 秒推牆及 30 秒冷水計時、感官清單與方塊呼吸引導。

## 安裝與執行

使用 Node.js 24 與 npm 11，已在 Node.js 24.22.3、npm 11.19.1 驗證。從儲存庫根目錄執行：

```bash
npm ci
npm run dev
```

在瀏覽器開啟 Vite 終端機顯示的位址。正式建置與預覽：

```bash
npm run build
npm run preview
```

`npm run build` 依序執行 TypeScript 型別檢查、ESLint 與 Vite 建置，輸出至 `dist/`。功能回歸可參考 [PROJECT_STATUS.md](PROJECT_STATUS.md) 的驗證清單。

## 資料與架構

牌卡定義在 `src/data/cards.ts`，互動零件位於 `src/components/`，四種模式位於 `src/modes/`。React 與 TypeScript 負責互動，Vite 負責建置，Lucide React 提供圖示，html2canvas 於瀏覽器產生 PNG，Noto Sans TC 隨網站資源提供。按鈕微動態使用 Taste Skill 的本地樣式，授權見 [Taste Skill MIT License](public/taste/LICENSE)。

會談輸入與選擇保留在目前頁面的記憶體。使用「清除紀錄」或重新整理即可清除。手動下載的 PNG 存於裝置，需由使用者另行管理。專案無需環境變數、後端、資料庫或外部 API。

`dist/` 可由靜態網站服務提供。目前未設定正式部署或網站網址。開發、交接及 GitHub 保存流程見 [AGENTS.md](AGENTS.md)，版本紀錄見 [CHANGELOG.md](CHANGELOG.md)。
