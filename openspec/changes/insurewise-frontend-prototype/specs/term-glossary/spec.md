# Spec Delta

## Purpose

讓使用者在遇到自負額、代位求償、除外責任等專業保險術語時，可以直接點擊查看白話文解釋與實際案例，降低閱讀門檻。

## ADDED Requirements

### Requirement: Clickable terms
比較表、推薦頁、決策輔助頁與報告中出現的已收錄術語 SHALL 以可辨識的樣式（虛線底線）標示，點擊後 MUST 在原頁面開啟說明視窗，不離開目前頁面。

#### Scenario: Click a term in comparison table
- **WHEN** 使用者點擊比較表中的「自負額」
- **THEN** 系統在目前頁面開啟說明視窗，顯示白話解釋與實際案例，關閉後回到原位置

### Requirement: Term content
每個術語 SHALL 包含：術語名稱、一句話白話解釋、詳細說明、至少一個實際案例（含金額的情境），以及相關術語連結。初版 MUST 收錄至少：自負額、代位求償、除外責任、等待期、保險金額、第三人責任險、車體損失險（甲乙丙式）、超額責任險、不足額保險、理賠申請期限。

#### Scenario: Term shows a worked example
- **WHEN** 使用者開啟「自負額」說明
- **THEN** 視窗顯示類似「車損修理費 3 萬元、自負額 5,000 元，保險公司賠 2.5 萬元」的案例

#### Scenario: Navigate to related term
- **WHEN** 使用者在「代位求償」說明中點擊相關術語「第三人責任險」
- **THEN** 視窗切換為「第三人責任險」的說明

### Requirement: Knowledge base page
系統 SHALL 提供保險知識庫頁，列出所有術語，可依類別篩選並以關鍵字搜尋。

#### Scenario: Search term
- **WHEN** 使用者在知識庫搜尋框輸入「求償」
- **THEN** 列表只顯示名稱或說明包含「求償」的術語

#### Scenario: No match
- **WHEN** 搜尋關鍵字沒有符合的術語
- **THEN** 系統顯示「找不到相關術語」並建議詢問 AI 助手
