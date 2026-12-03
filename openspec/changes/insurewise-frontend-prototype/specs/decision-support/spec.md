# Spec Delta

## Purpose

當使用者無法在數個產險方案之間做決定時，提供保障差異摘要、優缺點分析，以及不同事故情境下的理賠金額試算，協助做出決定。

## ADDED Requirements

### Requirement: Coverage difference summary
決策輔助頁 SHALL 針對使用者勾選的 2 到 4 個方案，以文字列出主要差異（例如「A 涵蓋竊盜、B 不涵蓋」、「C 保費比 A 每月多 NT$320」），只列出方案之間不同的項目。此摘要為免費內容。

#### Scenario: Summary lists only differences
- **WHEN** 使用者比較兩個除竊盜險外完全相同的方案
- **THEN** 差異摘要只列出竊盜險一項差異與保費差額

### Requirement: Pros and cons analysis
系統 SHALL 為每個勾選的方案列出優點與缺點各至少 2 條。未解鎖時 MUST 只顯示每個方案的第 1 條優點與第 1 條缺點，其餘以鎖定樣式顯示。

#### Scenario: Locked pros and cons
- **WHEN** 未購買報告的使用者開啟決策輔助頁
- **THEN** 每個方案顯示 1 條優點、1 條缺點，其餘條目被遮蔽並顯示「解鎖完整報告」

#### Scenario: Unlocked pros and cons
- **WHEN** 已購買該類別報告的使用者開啟決策輔助頁
- **THEN** 每個方案顯示全部優缺點

### Requirement: Claim scenario simulator
系統 SHALL 提供該類別的預設事故情境（例如汽車險：追撞他車、車輛失竊、颱風泡水；旅平險：海外住院、班機延誤），使用者選擇情境並可調整損失金額後，系統 MUST 以各方案的保額、自負額與涵蓋範圍計算各方案可理賠金額與自付金額，並以並排數字呈現。

#### Scenario: Simulate a collision claim
- **WHEN** 使用者選擇「追撞他車」並輸入損失 NT$80,000
- **THEN** 系統顯示每個方案的可理賠金額與自付金額，未涵蓋此情境的方案顯示理賠 NT$0 並註明原因

#### Scenario: Claim capped by insured amount
- **WHEN** 使用者輸入的損失高於某方案保額
- **THEN** 該方案理賠金額以保額扣除自負額為上限

#### Scenario: Invalid loss amount
- **WHEN** 使用者輸入負數或非數字的損失金額
- **THEN** 系統顯示錯誤訊息且不更新試算結果

### Requirement: Simulator access by tier
免費使用者 SHALL 可使用第 1 個預設情境的試算（含調整損失金額）；其餘情境 MUST 標示為付費解鎖內容。

#### Scenario: Free user tries locked scenario
- **WHEN** 未購買報告的使用者點選第 2 個情境
- **THEN** 系統顯示該情境需解鎖，並提供前往購買報告的按鈕

### Requirement: Results are estimates
試算結果 SHALL 標示為依公開條款與模擬資料計算之估算值，實際理賠以保險公司審核為準。

#### Scenario: Disclaimer under results
- **WHEN** 系統顯示試算結果
- **THEN** 結果下方顯示估算免責說明
