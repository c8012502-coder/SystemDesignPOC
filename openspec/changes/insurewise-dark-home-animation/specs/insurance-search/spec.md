# Spec Delta

## MODIFIED Requirements

### Requirement: Property insurance categories
系統 SHALL 提供六種保險類別供選擇：汽車險、機車險、旅平險、住宅火險、醫療險（實支實付）、壽險（定期壽險）；每個類別顯示名稱、圖示、簡述與主要保障項目，並各自定義條件輸入欄位。醫療險的基本資料 MUST 包含被保險人年齡與職業類別；壽險的基本資料 MUST 包含被保險人年齡、是否吸菸與希望的保障年期。醫療險與壽險 MUST 與其他類別一樣支援比較、篩選、排序、推薦、決策輔助、事故情境理賠試算與購買比較報告。

#### Scenario: View categories
- **WHEN** 使用者開啟保險選擇頁
- **THEN** 系統顯示汽車險、機車險、旅平險、住宅火險、醫療險、壽險六張類別卡片

#### Scenario: Choose a category
- **WHEN** 使用者點擊「汽車險」卡片的「選擇此類別」
- **THEN** 系統進入汽車險的條件輸入步驟

#### Scenario: Health insurance flow
- **WHEN** 使用者選擇醫療險，輸入年齡 35、職業類別第 1 類、預算與必要保障後完成三個步驟
- **THEN** 系統顯示醫療險方案比較頁，保費依年齡與職業類別估算並標示「估算」

#### Scenario: Life insurance claim simulation
- **WHEN** 使用者在壽險決策輔助頁選擇「身故」情境並輸入家庭所需金額
- **THEN** 系統顯示各方案理賠金額（不超過保額）與尚缺的保障金額

#### Scenario: Unknown category
- **WHEN** 使用者開啟 `/compare/dental` 等不存在的類別網址
- **THEN** 系統顯示 404 頁面
