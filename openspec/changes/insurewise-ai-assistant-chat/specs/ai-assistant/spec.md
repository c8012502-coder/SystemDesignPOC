# Spec Delta

## Purpose

AI 助手讓不知道怎麼選的使用者用對話取得推薦：助手逐步詢問必要條件，在對話中直接給出前 3 名方案與原因，並把條件與網站的比較、推薦、決策流程共用。原型階段以規則運作，之後可改接真正的 AI 而不改變畫面行為。

## ADDED Requirements

### Requirement: Conversational recommendation flow
AI 助手 SHALL 能以對話完成推薦。開始的方式有三種：使用者點擊「幫我挑保險」、輸入推薦類問題（例如「推薦」「不知道怎麼選」「幫我選」）、或由頁面上的「問AI助手」按鈕開啟。

助手 MUST 依序詢問尚未取得的資訊：
1. 險種（汽車、機車、旅平、住宅火險、醫療、壽險）；
2. 該險種的每一個基本資料欄位；
3. 預算上限；
4. 想要的保障項目（可略過）；
5. 風險偏好。

每個問題 MUST 一次只問一項。

#### Scenario: Complete a recommendation by quick replies
- **WHEN** 使用者開啟助手、點擊「幫我挑保險」，再依序點選「醫療險」、年齡輸入 30、職業類別「第 1 類」、預算「8,000 以內」、保障「略過」、風險「平衡」
- **THEN** 助手在對話中顯示醫療險前 3 名方案

#### Scenario: Start from a typed request
- **WHEN** 使用者輸入「不知道怎麼選」
- **THEN** 助手開始推薦對話，第一個問題是要哪一種保險，並提供 6 個險種按鈕

### Requirement: Quick replies and free text
每個對話問題 SHALL 提供快速回覆按鈕：
- 險種、選項型欄位、風險偏好：每個選項一個按鈕；
- 預算：依險種提供 3 個常見金額；
- 保障項目：可多選，加上「完成」與「略過」。

使用者也 MUST 能以打字回答。數字欄位 MUST 接受「30」「30歲」「8000元」「8,000」等寫法。

#### Scenario: Typed number answer
- **WHEN** 助手詢問年齡時使用者輸入「35歲」
- **THEN** 助手記錄年齡 35 並詢問下一個欄位

### Requirement: Extract several answers from one message
使用者一句話中提到的險種、年齡、預算 SHALL 一次記錄，助手 MUST 只詢問仍缺少的項目。

#### Scenario: Several facts in one sentence
- **WHEN** 使用者輸入「我30歲想找醫療險，預算8000」
- **THEN** 助手不再詢問險種、年齡與預算，下一個問題是職業類別

### Requirement: Answer validation
助手 SHALL 以與條件輸入頁相同的規則檢查答案。答案無法辨識或超出範圍時，助手 MUST 說明正確範圍並重問同一題，不前進到下一題。

#### Scenario: Out-of-range age
- **WHEN** 壽險對話中詢問年齡時使用者輸入「90」
- **THEN** 助手回覆年齡需介於 20–70 歲並再次詢問年齡

### Requirement: Recommendations shown in the conversation
條件齊全後，助手 SHALL 在對話中顯示依網站推薦規則計算的前 3 名方案。每個方案 MUST 顯示：
- 公司；
- 方案名稱；
- 依使用者條件估算的保費與繳費週期；
- 至少一個推薦原因。

推薦結果 MUST 與同條件下推薦頁的前 3 名一致。

#### Scenario: Same result as recommendation page
- **WHEN** 使用者在對話中完成機車險推薦，再點擊「推薦詳情」
- **THEN** 推薦頁顯示的前 3 名方案與對話中的 3 個方案相同且順序相同

### Requirement: Shared conditions with the form
對話完成時，助手 SHALL 把收集到的條件存成該險種的條件，與條件輸入頁填寫的效果相同。若該險種已有條件，助手開始問基本資料前 MUST 提供「沿用上次條件」按鈕；點擊後直接顯示推薦結果。

#### Scenario: Continue to comparison without refilling
- **WHEN** 使用者在對話中完成汽車險推薦後點擊「查看完整比較」
- **THEN** 系統進入汽車險比較頁，直接顯示依對話條件估算的保費，不要求重新輸入條件

#### Scenario: Reuse saved conditions
- **WHEN** 使用者已在條件輸入頁填過旅平險，之後在助手選擇「旅平險」並點擊「沿用上次條件」
- **THEN** 助手直接顯示旅平險前 3 名方案

### Requirement: Next steps after recommendation
推薦結果下方 SHALL 提供以下入口，點擊後關閉助手視窗並前往對應頁面：
- 「查看完整比較」：該險種比較頁；
- 「推薦詳情」：該險種推薦頁；
- 「決策輔助」：比較前 2 名方案的差異、優缺點與理賠試算。

另 MUST 提供「重新開始」。

#### Scenario: Go to decision support
- **WHEN** 使用者在對話推薦結果點擊「決策輔助」
- **THEN** 系統進入該險種的決策輔助頁，並已選取對話中的前 2 名方案

### Requirement: Cancel and restart
推薦對話進行中，使用者 SHALL 能點擊或輸入「取消」結束對話，或輸入「重新開始」從險種重新問起。取消後助手 MUST 回到一般問答。

在推薦對話中輸入的術語問題（例如「什麼是自負額」），助手 MUST 先回答術語，再重問目前的問題。

#### Scenario: Ask a term in the middle
- **WHEN** 助手詢問預算時使用者輸入「什麼是自負額」
- **THEN** 助手回覆自負額的解釋，接著再次詢問預算

### Requirement: Demo labelling and replaceable reply source
助手視窗 SHALL 標示「示範」，說明目前是規則式回覆，而且不送出任何資料到外部服務。

畫面 MUST 只透過資料服務層取得助手回覆。之後改由後端（含大型語言模型）回覆時，回覆格式與畫面行為維持不變。回覆格式包含：文字、快速回覆、方案卡片、連結、更新後的對話狀態。

#### Scenario: Demo label
- **WHEN** 使用者開啟助手
- **THEN** 視窗標題旁顯示「示範」
