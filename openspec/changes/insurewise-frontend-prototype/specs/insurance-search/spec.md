# Spec Delta

## Purpose

讓使用者選擇產險類別並透過少數簡單步驟輸入一次基本條件，系統即可產生各家產險公司的比較結果，且條件在比較、推薦、試算等頁面間共用，不需重複填寫。

## ADDED Requirements

### Requirement: Property insurance categories
系統 SHALL 提供四種產險類別供選擇：汽車險、機車險、旅平險、住宅火險；每個類別顯示名稱、圖示、簡述與主要保障項目。

#### Scenario: View categories
- **WHEN** 使用者開啟保險選擇頁
- **THEN** 系統顯示汽車險、機車險、旅平險、住宅火險四張類別卡片

#### Scenario: Choose a category
- **WHEN** 使用者點擊「汽車險」卡片的「選擇此類別」
- **THEN** 系統進入汽車險的條件輸入步驟

### Requirement: Step-based condition input
系統 SHALL 以不超過 3 個步驟收集條件：步驟一為該類別的基本資料（例如汽車險為車齡、車價、駕駛人年齡），步驟二為預算範圍與想要的保障項目，步驟三為生活型態與風險偏好；每一步 MUST 顯示目前進度，並可返回上一步修改。

#### Scenario: Complete the steps
- **WHEN** 使用者依序完成三個步驟並按下「查看比較結果」
- **THEN** 系統顯示該類別的方案比較頁，結果已依輸入條件篩選

#### Scenario: Go back to edit
- **WHEN** 使用者在步驟三按「上一步」
- **THEN** 系統回到步驟二，且先前輸入的值仍保留

### Requirement: Input validation
系統 SHALL 驗證必填欄位與數值範圍，未通過時 MUST 在欄位旁顯示錯誤訊息並阻止進入下一步。

#### Scenario: Missing required field
- **WHEN** 使用者未填駕駛人年齡就按「下一步」
- **THEN** 系統在該欄位旁顯示「請輸入駕駛人年齡」，並停留在目前步驟

#### Scenario: Invalid budget range
- **WHEN** 使用者輸入的預算下限大於上限
- **THEN** 系統顯示「預算下限不可大於上限」並阻止進入下一步

### Requirement: Conditions are shared across pages
使用者輸入的條件 SHALL 被保存，比較、推薦、決策輔助頁面 MUST 直接使用；重新整理頁面或之後再次造訪時，條件 MUST 仍保留，直到使用者主動修改或清除。

#### Scenario: Reuse conditions on recommendation page
- **WHEN** 使用者完成條件輸入後切換到推薦頁
- **THEN** 推薦頁直接以已輸入的條件產生結果，不再要求填寫

#### Scenario: Conditions survive reload
- **WHEN** 使用者完成條件輸入後重新整理瀏覽器
- **THEN** 比較頁仍以同一組條件顯示結果

### Requirement: Edit conditions summary
比較、推薦、決策輔助頁 SHALL 顯示目前條件摘要與「修改條件」按鈕，點擊後回到條件輸入步驟並帶入原值。

#### Scenario: Edit from comparison page
- **WHEN** 使用者在比較頁點擊「修改條件」
- **THEN** 系統開啟條件輸入步驟一，所有欄位帶入目前的值
