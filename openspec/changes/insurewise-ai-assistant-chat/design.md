# Design

## Context

- `AiAssistant.vue` 目前的運作方式：
  - 開關狀態與訊息都放在元件內；
  - 回覆來自 `logic/assistant.js` 的 `assistantReply()`，依關鍵字回一句話加連結；
  - 其他頁面無法開啟助手。
- 條件資料：
  - 存在 `stores/conditions`，結構為 `{ basics, budgetMin, budgetMax, requiredCoverages, lifestyle, riskLevel, completed }`；
  - 比較、推薦、決策頁都從這裡讀取。
- 推薦結果：由 `logic/recommend.js` 的 `topRecommendations()` 計算，`api.getPlans(categoryId, basics)` 提供依條件估算的保費。
- 驗證規則：在 `logic/validate.js`（`validateBasics`、`validateBudget`）。
- 類別欄位定義：在 `categories.js` 的 `conditionFields`（number／select）、`coverages`、`defaultBudget`、`RISK_OPTIONS`。

## Goals / Non-Goals

**Goals:**
- 對話推薦重用既有的類別定義、驗證與推薦計分。新增險種時，對話自動支援，不需另寫問題。
- 對話與表單產生完全相同的條件資料，推薦結果與推薦頁一致。
- 把「產生回覆」集中在一個非同步函式，之後替換成後端 LLM。

**Non-Goals:**
- 不接任何大型語言模型或外部 API。
- 不理解複雜語句：只擷取險種、數字（年齡／預算）、選項文字與固定指令。
- 對話中不詢問生活型態（選填欄位），以縮短對話。推薦頁仍可補填。
- 對話內容不寫入 localStorage，只保留到分頁關閉。

## Decisions

### D1. 對話狀態機為純函式 `logic/assistantFlow.js`
- `startFlow(prefill)` 回傳初始狀態。
- `nextTurn(state, input, ctx)` 回傳 `{ state, reply }`：
  - `input` 為 `{ text }` 或快速回覆 `{ value }`；
  - `ctx` 為 `{ categories, terms, saved }`，其中 `saved` 是已存條件；
  - `reply` 為 `{ text, quick: [{label, value, multi?}], links }`。
- 狀態內容：
  - `{ step, categoryId, basics, budgetMax, requiredCoverages, riskLevel, pendingMulti }`；
  - `step` 為 `category → field:<key> → budget → coverages → risk → done`。
- 問題由類別資料產生：
  - `conditionFields` 的 number 欄位問「請問{label}？（{min}–{max}{unit}）」；
  - select 欄位以選項作為快速回覆。
- 每回合先做「擷取」，再決定下一個缺少的步驟：
  - 擷取險種（沿用 `CATEGORY_KEYWORDS`，改為從 `assistant.js` 匯出）；
  - 擷取「N歲」為年齡；
  - 擷取「預算N」或「N元」為預算上限；
  - 目前步驟若是數字欄位，純數字直接當答案。
- 驗證沿用 `validateBasics`（逐欄）與 `validateBudget`，失敗時回覆錯誤訊息並重問。
- 預算快速回覆依 `defaultBudget` 給 3 個值：下限、中間、上限，以千為單位取整。
- 條件齊全時 `step = 'done'`，並回傳 `conditions`，格式與 `QuoteView` 存的相同：`budgetMin: null`、`lifestyle: []`、`completed`。
- 替代方案：把問答寫成每個險種一份腳本。不採用，因為重複而且新增險種要再寫一次。

### D2. 介接點 `api.assistantChat({ text, value, state })`
- 原型實作的流程：
  1. 若不在推薦對話中，先用既有 `assistantReply()` 判斷術語／付費問題；推薦類問題轉為啟動對話。
  2. 若在對話中，呼叫 `nextTurn`。
  3. 若 `done`，呼叫 `getPlans` 與 `topRecommendations`，附上 `plans: [{ id, company, name, premium, period, reasons }]` 與 3 個連結。
- 回傳 `{ messages: [reply...], state, conditions? }`。
- 正式版改成 `POST /api/assistant/chat`。後端可以用 Claude 等 LLM 搭配工具呼叫（查方案、算推薦），只要回傳相同格式即可。README 記錄此端點。
- 條件寫入 store 由元件負責（`conditions` 有回傳時呼叫 `condStore.set`）。後端版本也回傳 `conditions`，前端行為不變。

### D3. 對話中的指令與插話
- 「取消」：結束對話；「重新開始」：回到選險種。
- 在對話中，輸入若含已知術語而且不是目前題目的答案，先回術語解釋，再附上目前的問題。
- 選擇險種後，若 `saved[categoryId]?.completed` 為真，快速回覆加「沿用上次條件」。點擊後直接以已存條件產生推薦，不覆寫已存資料。

### D4. 全域 `stores/assistant.js`（Pinia）
- 狀態：`isOpen`、`messages`、`flow`。訊息不存，換頁時保留在記憶體中。
- 提示泡泡的顯示狀態放在 `AiAssistant.vue`，不存 localStorage（2026-12-05 依使用者要求：開過助手或按過關閉後仍要再出現）。
- 動作：`open({ startRecommend })`、`close()`、`send(input)`。
  - `send` 呼叫 `api.assistantChat`，期間顯示「輸入中…」，並擋重複送出。
  - `open({ startRecommend: true })` 若目前不在對話中，送出一則「幫我挑保險」。
- 首頁按鈕、提示泡泡、步驟卡片都呼叫 `assistant.open({ startRecommend: true })`。

### D5. 助手視窗介面
- 視窗加大：`max-w-96`、高度 `min(36rem, 100svh-8rem)`。
- bot 訊息下方顯示：
  - 快速回覆按鈕；多選題以勾選樣式加「完成」。
  - 方案卡片：名次、公司、方案名稱、保費、第一個原因。
- 只有最新一則 bot 訊息的快速回覆可以點，舊的停用，避免狀態錯亂。
- 輸入框 placeholder：對話中顯示「也可以直接打字回答」，平時顯示「輸入問題…」。
- 標題列下方顯示一行說明：「示範：規則式回覆，資料不會送出到外部」。
- 歡迎訊息附「幫我挑保險」「什麼是自負額？」兩個快速回覆。

### D6. 首頁
- `CategoryShowcase`：
  - 「開始比價」RouterLink 改為 `<button>`「問AI助手」（icon `lucide:bot`），`data-testid="showcase-ask-ai"`；
  - 按鈕上方加標語「不知道怎麼選？AI助手幫你選」（`sc-red` 強調「AI助手」）；
  - 標語與按鈕在動畫中一起淡入。
- 按鈕下方加一個次要文字連結「或自行比較 →」連到 `/select`，保留自行比較入口。
  - 理由：使用者要的是兩條路，首頁主按鈕改成 AI 後，需要另一個明顯但次要的入口。
- `HomeView` 步驟卡片「AI推薦與決策輔助」加「問 AI 助手 →」按鈕。
- 提示泡泡：
  - 在 `AiAssistant.vue` 中，位於浮動按鈕上方；
  - 首頁依 `CategoryShowcase` 的時間軸延遲到 6.6 秒後出現（以 `route.name === 'home'` 判斷，減少動態時不延遲）；
  - 其他頁面延遲 1.5 秒；助手關閉後 1.5 秒再出現；按關閉只隱藏目前頁面，換頁後再出現。

## Risks / Trade-offs

- [規則式擷取可能誤判，例如「預算 30」被當年齡] → 只在明確樣式（「N歲」「預算N」「N元」）或目前題目是該欄位時才擷取。錯誤時使用者可輸入「重新開始」。
- [對話與表單的條件結構分歧] → 共用同一個建構函式產生條件物件，並以測試比對與 `QuoteView` 產生的欄位相同。
- [浮動提示泡泡干擾閱讀] → 只出現到使用者互動一次為止，可關閉；手機上縮短文字。
- [MODIFIED 的基準規格尚未封存] → 依 proposal 的封存順序處理。
