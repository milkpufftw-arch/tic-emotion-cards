# 用聲音選牌與會談回聽 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 讓少年在今日氛圍聽見不同的身體與情緒線索，並把會談前後想留的一到兩首變成可重新播放的連結。

**Architecture:** 用固定的曲目資料表描述站內短試聽與牌卡對應。擴充原有音訊控制器，讓短片段與原播放器使用同一音量並互斥播放。會談前後曲目在頁面內獨立編輯，分享時只用版本和曲目識別碼重建回聽頁。

**Tech Stack:** React 19、TypeScript、Vite、Web Audio API、GitHub Pages、Playwright 開發測試。

**Spec:** [2026-12-03-music-check-in-design.md](../specs/2026-12-03-music-check-in-design.md)

## Global Constraints

- 四色各提供兩段，七張首頁身體牌共用十二段站內原創試聽，長度約五到八秒。
- 打開「今日氛圍」時保持安靜。少年主動開啟「聲音試聽」後，選到有試聽的氛圍或身體牌才播放短片段。
- 試聽音量隨現有音量控制調整，起始音量維持 25%，聲音淡入淡出。既有四色電台、環境音、選牌、收藏與 PNG 沿用原本操作。
- 前後是獨立選填項目，帶走一到兩首。外部曲目在點入口時才連線。
- 自訂文字、姓名、時間軸、牌號、色區、收藏與會談筆記留在原分頁。穩定的曲目編號和版本可保留後續相容性。
- 網站維持靜態發布。實測 `/tic-emotion-cards/` 路徑，發布仍依專案審核流程。

## Review Focus

- 檔案在換牌、收起或重置後才到達時，舊請求不能出聲。測試放在任務 2。
- 原播放器有正在播放的歌曲時，短試聽完成只留下可接續的位置。測試放在任務 2。
- 已選滿兩張身體牌時，試聽不能替少年改選或多選。測試放在任務 2。
- 外部網址有追蹤參數、偽裝網域，或分享片段混入額外鍵值時，回聽頁只接收規格內的識別碼。測試放在任務 3。
- 回聽網址從新裝置、部署子路徑或不支援的版本開啟時，顯示曲目或可返回的錯誤提示，維持靜音。測試放在任務 4。

### Task 1: 曲目資料與十二段原創短試聽

**Files:** 建立 `src/data/auditions.ts`、`public/audio/auditions/*.mp3`、`playwright.config.ts` 和 `tests/music-catalog.spec.ts`。在 `package.json` 與鎖定檔加入 Playwright 開發測試。

**Interfaces:** `AuditionId` 為穩定 ID 聯集。匯出 `auditions`、`zoneAuditions` 和 `bodyAuditions`。每個段落記錄 `title: string` 與 `file: string`。四色為兩元素陣列，身體牌依牌號對應一到兩個 ID。

- [ ] **寫測試**。在 `curated catalog matches the approved scope` 核對資料表。另一個測試逐檔從瀏覽器解碼，確認檔案可讀、長度 5–8 秒且首尾平順。

  ```ts
  expect(Object.keys(auditions)).toHaveLength(12)
  expect(Object.values(zoneAuditions).map(ids => ids.length)).toEqual([2, 2, 2, 2])
  expect(Object.keys(bodyAuditions).map(Number)).toEqual([1, 2, 5, 16, 61, 63, 65])
  expect(decodedDuration).toBeGreaterThanOrEqual(5)
  expect(decodedDuration).toBeLessThanOrEqual(8)
  ```
- [ ] **看測試先失敗**。以 Playwright 啟動 Vite 的 Pages 子路徑，執行 `npx playwright test tests/music-catalog.spec.ts`，確認缺少曲目資料或音檔。
- [ ] **實作資料與音檔**。曲目 ID 採 `red-dense`、`red-heavy`、`yellow-stops`、`yellow-spaced`、`blue-sparse`、`blue-tail`、`green-steady`、`green-air`、`ground-steps`、`shoulders-release`、`stretch-plucks`、`anticipation`。每個檔名為同名 MP3，依設計稿配對，並檢查響度一致與沒有突發峰值。測試以 Playwright 的 Chromium 執行，既有瀏覽器可由環境指定執行檔。
- [ ] **驗證**。再次執行 `npx playwright test tests/music-catalog.spec.ts` 及 `npm run build`，兩者須通過。
- [ ] **提交**。提交音檔、目錄與測試，訊息為 `Add original check-in sound catalog`。

### Task 2: 點四色與身體牌試聽

**Files:** 修改 `src/lib/ambient.ts` 的音訊控制、`src/App.tsx` 的清理入口、`src/modes/CheckIn.tsx` 的選牌事件與 `src/styles.css`。建立 `src/components/AuditionControls.tsx`、`tests/music-audition.spec.ts`。

**Interfaces:** `useAmbientAudio()` 增加 `playAudition(id: AuditionId): void`、`stopAudition(): void`、`auditionPlaying: AuditionId | null`、`auditionLoading: AuditionId | null`、`auditionError: string`。另提供 `playRadio(track: Zone): void` 給回聽頁主動播放整曲，停播可沿用現有播放控制。

- [ ] **寫測試**。`auditions start only after opt-in and a card selection` 先記錄初次進頁點色區和第 61 張時的請求。`compare a second zone or body clip` 驗證紅區兩段及第 01 張的替代片段。滿兩張時第三張仍停用。自然播完保留重聽按鈕。

  ```ts
  expect(requestedClips).toEqual([])
  await page.getByRole('switch', { name: '聲音試聽' }).click()
  expect(requestedClips).toEqual([])
  // 點紅區並切換第二段，再點第 01 張並比較第二段。
  expect(requestedClips.at(-1)).toBe('anticipation.mp3')
  expect(requestedClips).toContain('red-heavy.mp3')
  ```
- [ ] **補上播放與取消測試**。先點紅再點綠，讓紅區音檔晚於綠區回應，確認只有綠區開始播放。另攔截晚到的音檔，切換站內分頁、模擬瀏覽器進背景、開休息畫面、停用試聽或重置，確認該檔完成後各情況無播放。原音軌在短試聽時暫停，片段播完後保持暫停，可從原位置手動恢復。音量 25% 和既有播放操作均正常。
- [ ] **看測試先失敗**。執行 `npx playwright test tests/music-audition.spec.ts`，確認目前首頁沒有聲音試聽控制。
- [ ] **實作試聽控制**。在原控制器的 AudioContext 和總音量上新增單次播放來源。保持正常播放器的進度和選曲。用中止控制與目前請求身分雙重檢查，停止播放時也中止等待中的請求。新片段在舊聲音淡出後開始。依實際結束事件清理來源，載入失敗時可重試。
- [ ] **接上首頁事件**。開關預設關閉。啟用後，點色區或新選的對應身體牌便試聽第一段。控制區提供停止、重聽與切換另一段。先留白、離開今日氛圍、瀏覽器移至背景、開啟休息或重置時清理試聽。選牌開關和暫停可用鍵盤操作。
- [ ] **驗證**。執行任務 1–2 的 Playwright 測試及 `npm run build`，兩者須通過。
- [ ] **提交**。提交站內試聽控制與測試，訊息為 `Preview sounds during today check-in`。

### Task 3: 編輯會談前後曲目與分享網址

**Files:** 建立 `src/lib/listening-link.ts`、`src/components/CheckInPlaylist.tsx`、`tests/music-share.spec.ts`。修改 `src/modes/CheckIn.tsx` 與必要樣式。

**Interfaces:** `ListeningTrack` 含 `{kind: 'audition', id: AuditionId}`、`{kind: 'radio', id: Zone}` 或 `{kind: 'youtube' | 'spotify', id: string}`。匯出 `parseExternalTrack(input: string): ListeningTrack | null`、`externalTrackUrl(track: ListeningTrack): string | null`、`createListeningUrl(base: URL, tracks: readonly ListeningTrack[]): string`、`parseListeningHash(hash: string): {kind: 'none'} | {kind: 'invalid'} | {kind: 'ready', tracks: ListeningTrack[]}`。採版本 1 URL fragment，形式為 `#listen=v1&t=audition%3Ared-dense`，兩首以重複的 `t` 鍵保留順序。

- [ ] **寫測試**。`round-trip only validated track IDs` 驗證單曲與兩首的順序，重複曲目只留下單一項目。以 `RangeError` 拒絕零首或三首不同曲目，以 `TypeError` 拒絕無效識別碼。讀取時拒絕未知版本、未知編號或額外鍵值。驗證兩平台原曲連結會移除追蹤參數，並拒絕偽裝網域、帳密、非曲目頁及自訂協定。

  ```ts
  expect(parseListeningHash('#listen=v1&t=audition%3Ared-dense')).toEqual({
    kind: 'ready', tracks: [{ kind: 'audition', id: 'red-dense' }],
  })
  expect(parseListeningHash('#listen=v1&t=radio%3Ared&note=x')).toEqual({ kind: 'invalid' })
  expect(parseListeningHash('#atmospheres')).toEqual({ kind: 'none' })
  expect(parseExternalTrack('https://open.spotify.com.example.com/track/0123456789abcdefghijkl')).toBeNull()
  ```

- [ ] **寫收尾測試**。試聽關閉時仍能分別設定、修改與清除前後曲目。當下的試聽不改動曲目。確認選一首、兩首與同一首時的回聽網址。模擬 `navigator.clipboard.writeText` 和 `document.execCommand('copy')` 均被拒絕，仍可手動選取。切至其他模式後再回來保留本次選擇，清空重置後兩格清空。
- [ ] **看測試先失敗**。執行 `npx playwright test tests/music-share.spec.ts`，確認缺少本功能的解析器與收尾控制。
- [ ] **實作網址規則**。只將白名單內的站內曲目或已驗證的外部 ID 組入 fragment。YouTube 沿用 `parseVideoId` 與 `youtubeLink`。Spotify 僅接受 `open.spotify.com` 的 `/track/<id>` 路徑，可含語系前綴，ID 為 22 位英數。輸出使用 HTTPS 原曲網址並剝除其他欄位。
- [ ] **實作首頁收尾區**。用兩個獨立選填槽保存狀態。可直接挑站內候選、放入正在核對的段落或貼有效原曲網址。預設勾選有內容的槽位，複製前可去掉任一首。重複選曲以同一曲目計，沿用 `copyText` 並提供手動選取網址。
- [ ] **驗證**。執行任務 1–3 的測試及 `npm run build`，兩者須通過。
- [ ] **提交**。提交前後曲目、分享網址與測試，訊息為 `Share selected check-in tracks`。

### Task 4: 回聽頁與整輪驗收

**Files:** 建立 `src/modes/ListeningPage.tsx`、`tests/music-listening-page.spec.ts`。修改 `src/App.tsx`、`src/styles.css`、`README.md`、`PROJECT_STATUS.md`、`CHANGELOG.md`。如使用手冊已在主分支，更新相關操作章節。

**Interfaces:** `ListeningPage({ result, audio }: {result: Exclude<ReturnType<typeof parseListeningHash>, {kind: 'none'}>; audio: AmbientAudio})`。在 `App` 辨識回聽 fragment 並呈現此頁，站內曲目用原音訊控制器主動播放。

- [ ] **寫測試**。`shared listening page starts silent on a new device` 在新瀏覽器 context 開啟分享網址，驗證零音檔請求與零外部請求。驗證站內片段播一次，四色整曲可播放與暫停。外部入口連到已正規化的原曲。無效網址片段及音軌取得失敗時有提示和返回首頁的入口。手機寬度 320 像素時可操作。

  ```ts
  expect(audioRequests).toEqual([])
  expect(providerRequests).toEqual([])
  await expect(page.getByRole('link', {name: /在 YouTube 開啟/}))
    .toHaveAttribute('href', 'https://youtu.be/dQw4w9WgXcQ')
  ```
- [ ] **看測試先失敗**。執行 `npx playwright test tests/music-listening-page.spec.ts`，確認分享連結目前只開原首頁。
- [ ] **實作回聽頁**。呈現已保存的曲目和最少量的播放控制。開頁靜音，外部音樂以連結開啟。從回聽返回時使用既有首頁路徑，切換 fragment 時停止舊曲目。只有曲目資料參與呈現。
- [ ] **跑整輪驗收**。執行 `npx playwright test` 與 `npm run build -- --base=/tic-emotion-cards/`。本地供應建置檔，從 390 像素與桌面走完進場、短試聽、兩個曲目標記、複製連結、新分頁回聽與返回。回歸急救歌單、唱片牆、收藏、暫停休息、清空及 PNG。
- [ ] **更新說明**。文件說明試聽關閉、哪些牌有聲、回聽分享和資料保留範圍。記錄實測平台。
- [ ] **提交**。提交回聽頁、回歸測試與文件，訊息為 `Open take-home SIGNAL FM listening links`，依現有分支與 PR 流程交付。
