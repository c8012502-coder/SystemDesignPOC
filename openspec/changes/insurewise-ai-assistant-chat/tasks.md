# Tasks

## 1. 對話邏輯與介接點（ai-assistant）

- [x] 1.1 新增 `logic/assistantFlow.js`（`startFlow`、`nextTurn`）。
  - 實作擷取、依類別產生問題、驗證、指令、插話與輸出條件物件。
  - `assistant.js` 匯出 `CATEGORY_KEYWORDS`；推薦類問題改為回傳「啟動對話」標記。
  - 驗證：`logic.test.js` 涵蓋以下情況：
    - 醫療險以快速回覆走完；
    - 「我30歲想找醫療險，預算8000」只問職業類別以後的題目；
    - 壽險年齡 90 被拒並重問；
    - 輸入「35歲」被接受；
    - 對話中問術語後重問；
    - 取消與重新開始；
    - 沿用上次條件；
    - 產生的條件與 `QuoteView` 欄位相同。
- [x] 1.2 `services/api.js` 新增 `assistantChat()`，條件齊全時附上前 3 名方案與 3 個連結（比較、推薦、決策 `plans=前2名`）。
  - 驗證：`api.test.js` 中對話結果的前 3 名與以同條件呼叫 `topRecommendations` 的結果相同。

## 2. 助手介面（site-shell）

- [x] 2.1 新增 `stores/assistant.js`（`isOpen`、`messages`、`flow`；`open`、`close`、`send`）。
  - `AiAssistant.vue` 改用 store，並加入：快速回覆（單選、多選＋完成）、方案卡片、「輸入中…」、示範說明列、較大視窗。
  - 對話完成時寫入 `conditions` store。
  - 驗證：`views.test.js` 開啟助手完成汽車險對話後：
    - 顯示 3 張方案卡片；
    - 點「查看完整比較」進入 `/compare/car`，不顯示「請先輸入條件」；
    - 再開助手時對話仍在。
- [x] 2.2 加入提示泡泡：首頁 6.6 秒後、其他頁 1.5 秒後出現；助手關閉後再出現；按關閉只隱藏目前頁面，換頁後再出現（2026-12-05 依使用者要求，原為開過或關閉後不再出現）。
  - 驗證：`views.test.js` 確認出現、點擊會開啟助手並開始對話、關閉助手後再出現、按關閉後換頁再出現。

## 3. 首頁（home-showcase）

- [x] 3.1 `CategoryShowcase.vue`：「開始比價」改為「問AI助手」按鈕；加上標語「不知道怎麼選？AI助手幫你選」與「或自行比較 →」連結；`HomeView` 步驟卡片加「問 AI 助手」入口。
  - 驗證：`views.test.js` 中點擊 `showcase-ask-ai` 會開啟助手，第一則問題是險種，路由仍為 `/`；「或自行比較」導向 `/select`。
  - 驗證：以 Playwright 在 1440×900 與 375px 截圖，確認按鈕、標語、泡泡不重疊、無水平捲動。

## 4. 文件與整合驗證

- [x] 4.1 更新以下文件：
  - `frontend/README.md`：AI 助手對話推薦說明、API 表新增 `assistantChat` → `POST /api/assistant/chat`、需求對照第 5 項；
  - `insurewise-dark-home-animation` 中提到「開始比價」按鈕的文件。
  - 驗證：`npm run test`、`npm run build` 成功。
- [x] 4.2 以 Playwright 實際走一次：首頁動畫 → 問AI助手 → 對話完成醫療險推薦 → 決策輔助 → 返回首頁，確認無 console 錯誤。
