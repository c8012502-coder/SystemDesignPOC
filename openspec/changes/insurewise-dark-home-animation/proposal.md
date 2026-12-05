# Proposal

## Why

使用者在 SuperDesign 完成新的首頁設計稿「INSURWISE | 智慧聯網紅調精製版」（draft 9dca8d46-3b0e-4de7-ba5c-db661553a402，程式碼見 `改動程式碼參考.txt`，設計規範見 `改動需求.txt`），希望首頁改成深色紅調、以動畫敘事呈現保險類別。設計稿的 5 張卡片包含醫療險與壽險，使用者決定把這兩項保險正式納入網站，而不只是首頁上的圖片。

## What Changes

- **首頁改為整頁深色紅調**（背景 #0a0a0a、文字 #fdf8f3、強調 #dc2626、線條 #d4c5b9、玻璃卡片）。
- **BREAKING（首頁內容）**：刪除原第 1 區塊 Hero 與第 2 區塊「產險類別導覽」，改為全螢幕動畫區：
  1. 5 張類別卡片在中央堆疊進場；
  2. 「INSUREWISE」以紅色筆劃描繪後移往左上角；
  3. 卡片向右散開，米色虛線神經連線連到各卡片，左側標語逐字出現、說明文字與「開始比價」按鈕淡入；
  4. 卡片轉為灰階；**動畫結束後**滑鼠停留在卡片上才還原彩色並顯示該險種名稱與說明，點擊進入該險種條件輸入。
- 保留原第 3 區塊「不用反覆填資料、切換頁面」以下全部內容（如何運作、精選方案比價、免費體驗 CTA），只改為深色配色。
- **新增兩個保險類別：醫療險（實支實付）、壽險（定期壽險）**，與現有 4 種一樣可輸入條件、比較、篩選、推薦、決策輔助、理賠試算、購買報告；新增虛構壽險公司、方案、術語與事故情境的模擬資料。
- 網站定位文字由「產險比價」改為「保險比價」（頁尾、標題、選擇頁等）。保險選擇頁顯示 6 張類別卡片。
- **頁面配色漸層過渡**：從深色首頁進入其他頁面（或從其他頁面回到首頁）時，背景、文字、導覽列、頁尾的顏色以約 0.8 秒漸變，不會突然切換。
- 導覽列、頁尾、AI 助手在首頁使用深色樣式，其他頁面維持米色。導覽列連結維持現有網站結構，不採用設計稿中指向不存在頁面的連結（專業保障服務、關於我們等）。

## Capabilities

### New Capabilities
- `home-showcase`: 深色首頁的動畫類別展示：動畫順序、動畫結束後懸停才顯示類別內容、點擊導向、手機與觸控裝置、減少動態偏好、保留的首頁區塊。

### Modified Capabilities
- `insurance-search`: 類別由 4 種產險改為 6 種（新增醫療險、壽險），各有自己的條件欄位與保障項目。
- `site-shell`: 新增「依頁面切換深色／米色主題並以漸層過渡」與導覽列、頁尾、AI 助手的深色樣式。

> 註：上述兩個既有能力目前只存在於尚未封存的變更 `insurewise-frontend-prototype`。封存本變更前須先封存該變更，讓 `openspec/specs/` 有基準規格。

## Impact

- 前端程式：`HomeView.vue`（重寫上半部）、新元件 `components/home/CategoryShowcase.vue`、`App.vue`／`AppNav`／`AppFooter`／`AiAssistant`（主題）、`styles/main.css`（深色 tokens、動畫 keyframes、主題過渡）、`index.html`（Playfair Display 字型）、`router.js`（類別清單、首頁 `meta.theme`）。
- 模擬資料與邏輯：`services/mock/categories.js`、`companies.js`、`plans.js`、`terms.js`、`scenarios.js`；`logic/premium.js`（新增 2 個保費係數）、`logic/assistant.js`（關鍵字）。
- 測試：`mockData.test.js`、`api.test.js`、`logic.test.js`、`views.test.js` 需涵蓋新類別與首頁動畫狀態。
- 文件：`frontend/README.md`（類別、路由、需求對照）。
- 無新增套件依賴；動畫以 CSS＋少量 Vue 狀態實作。
