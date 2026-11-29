# 專案狀態與交接

| 項目 | 內容 |
| --- | --- |
| 專案 | SIGNAL FM，包含原有 60 張牌卡的黑膠唱片風互動網頁 |
| 儲存庫 | [milkpufftw-arch/tic-emotion-cards](https://github.com/milkpufftw-arch/tic-emotion-cards) |
| 審查分支 | 精選海報、首頁身體訊號與四色電台已由 [PR #6](https://github.com/milkpufftw-arch/tic-emotion-cards/pull/6)、[#7](https://github.com/milkpufftw-arch/tic-emotion-cards/pull/7) 與 [#8](https://github.com/milkpufftw-arch/tic-emotion-cards/pull/8) 合併至 `main`。使用手冊在 `codex/signal-fm-user-guide` 分支。 |
| 正式部署 | [SIGNAL FM](https://milkpufftw-arch.github.io/tic-emotion-cards/) 由 GitHub Pages 發布 `gh-pages` 分支根目錄。現行發布為 `a574c34`，含四色電台、首頁 22 張身體訊號和精選海報修正。 [部署紀錄](https://github.com/milkpufftw-arch/tic-emotion-cards/actions/runs/46213424846) |
| 套件版本 | `package.json` 為 1.0.0 |
| 更新日期 | 2026-11-29（台灣時間） |

## 本次完成

- 新增[網站介紹與使用手冊](USER_GUIDE.md)與[列印版 PDF](docs/SIGNAL-FM-USER-GUIDE.pdf)，包含五個分頁、播放器與互動工具、下載與會談紀錄、資料保存和會談帶領範例。畫面取自正式發布檔案。
- 加入四首約 48–60 秒的原創器樂循環，收錄於 `public/audio/`。今日氛圍會更新底部推薦，音軌由使用者選擇與播放。四首配樂統一響度，播放器支援淡入、交叉淡入淡出及暫停後續播。
- 精選歌單海報會略過未及時載入的封面並顯示幾何封面。匯出完成後可按「儲存 PNG」，逾時可以重試。
- 首頁四色專輯及 TRACK 01–60 均有照片風格封面。首頁四色與 TRACK 01–16 使用使用者提供的 800 × 800 JPEG。TRACK 17–60 根據牌意生成四區色調的獨立靜物照片風格封面，使用正方形 JPEG。
- 首頁四色專輯及 60 張牌卡可依檔名從 `public/covers/` 載入 JPG。缺檔或解碼失敗時會使用幾何封面，可分批新增插畫。

- 改版為 SIGNAL FM。移除側邊導覽，改用頂部膠囊分頁及常駐底部環境音播放列。沿用 60 張牌卡原文及四色分區。
- 保留今日氛圍、單曲時間軸、切歌快選與我的急救歌單，並套用深色介面至安全暫停、計時器、方塊呼吸及感官清單。
- 加入原生 Web Audio API 合成褐噪音、雨聲及海浪。首次播放由使用者啟動，初始音量設定 25%。休息遮罩有獨立播放控制。
- 加入 YouTube 隱私增強模式的單一預覽播放器、四首歌曲上限、分類、刪除及海報中的連結文字。
- 新增唱片牆、分類與逐批顯示、60 張唱片正反面、收藏、單張 PNG、收藏筆記、精選歌單 PNG 及 Markdown 紀錄。
- 清空重置會關閉音訊、取消未下載的匯出動作並清除頁面資料。

## 首頁身體訊號

- `codex/balanced-check-in` 分支新增六張日常身體訊號及其封面，先顯示六種不同感覺，可展開全部 22 張或先留白。原有 01–60 號可在唱片牆瀏覽。第 01 張的說明改為開放式提問。
- 通過 `npm run build` 與 Chromium 320–1440 像素寬度測試。已驗證看全部、收起時保留所選、留白與回到選牌、新牌的收藏、會談紀錄與 PNG，以及既有時間軸和唱片牆。

## 主要模組與注意事項

- `src/App.tsx` 保存跨分頁選擇、收藏與重置流程，`src/lib/ambient.ts` 管理即時音訊。 `src/lib/download.tsx` 管理 PNG 與剪貼簿操作。
- `src/data/cards.ts` 是牌卡資料來源，`src/modes/` 實作五個分頁，`src/components/` 管理卡片、收藏面板、計時工具與播放列。
- YouTube 是有效歌曲連結的選用功能。影片本身的地區、年齡、嵌入限制和裝置政策可能影響播放，因此另提供原始連結。應用程式無需資料庫、後端或環境變數。

## 安裝與驗證

- 使用手冊的操作文字已對照 `a574c34` 的發布內容，並核對六頁 A4、首頁畫面及 PDF 內網址。文件更新通過 `npm run build`。
- 四色電台通過建置與 GitHub Pages 路徑的 Chromium 測試，涵蓋四首音檔載入、循環、播放前保持靜音、換曲與暫停續播、載入失敗與重置，以及 320–1440 像素的播放器。現有音效及三種 PNG 通過回歸測試。
- 海報修正通過 `npm run build` 與 Chromium 測試，涵蓋封面請求停滯、瀏覽器阻擋自動下載、編碼逾時後重試、60 張收藏與長筆記、三種 PNG 及既有互動流程。
- 完整封面通過 `npm run build`。Chromium 在 1440 與 390 像素寬度均載入首頁四色與唱片牆全部 60 張 JPEG，並驗證翻面。另實測 TRACK 60 及含兩張新封面的收藏歌單 PNG。
- 身體雷達封面通過 `npm run build`，以 Chromium 在 1440 與 390 像素寬度檢查首頁四色專輯、今日氛圍與唱片牆的 01–16 封面、TRACK 17 幾何封面，以及 TRACK 16 翻面及單張 PNG 下載。
- 首批照片通過 `npm run build`，以 Chromium 在 1440、1024、390、320 像素寬度確認封面及版面，並驗證 TRACK 04 幾何封面、TRACK 01 翻面及單張 PNG 下載。
- 封面更新已通過正式建置及 Chromium 測試，涵蓋 64 個檔名、有效 JPG、缺檔、損壞圖片和網路載入失敗，以及翻面、單張與收藏海報匯出。圖檔放置方式見 [README](README.md#加入自製封面)。

- Node.js 24、npm 11，執行 `npm ci`、`npm run build`。開發使用 `npm run dev`。
- 建議使用虛構資料測試三種音軌、切換與暫停、五個分頁、各類牌卡翻面與工具、三類 PNG、剪貼簿、四首歌的增刪和重置。
- Chromium 回歸涵蓋所有分頁、五種尺寸、環境音輸出及重置、三種 PNG、剪貼簿、YouTube 連結解析與嵌入請求。另驗證 60 張牌皆能翻面、完整收藏歌單能匯出，並檢查 13 種視窗寬度的導覽列。雲端網路對 YouTube 回傳 403，嵌入以測試回應驗證，實際影片播放尚待正式網址檢查。
- 尚需在實體 iPad Safari 確認播放與 PNG 下載。GitHub Pages 的靜態發布檔使用 `npm run build -- --base=/tic-emotion-cards/` 建置。

前一版的 [Taste 視覺審查與效能紀錄](https://github.com/milkpufftw-arch/tic-emotion-cards/blob/6fedcc053ca15b6a27c933ea24864785c225286e/PROJECT_STATUS.md) 可供比對。
