# Spec Delta

## Purpose

根據使用者的預算、生活型態與風險需求，推薦適合的產險方案，並以清楚、可理解的條列方式說明推薦原因。

## ADDED Requirements

### Requirement: Recommendation scoring
系統 SHALL 依使用者條件為該類別每個方案計算 0–100 的推薦分數，計分因素至少包含：保費是否在預算內、是否涵蓋使用者要求的保障項目、保障額度是否符合風險偏好、是否符合生活型態（例如每日通勤、常出國、租屋）。相同條件 MUST 得到相同分數。

#### Scenario: Plan over budget scores lower
- **WHEN** 兩個方案保障相同，但 A 在預算內、B 超出預算
- **THEN** A 的推薦分數高於 B

#### Scenario: Deterministic result
- **WHEN** 使用者以相同條件重新整理推薦頁
- **THEN** 推薦順序與分數與先前相同

### Requirement: Top recommendations display
推薦頁 SHALL 顯示分數最高的 3 個方案卡片，依分數排序，第一名標示「最適合您」；每張卡片 MUST 顯示保險公司、方案名稱、保費（含資料來源圖示）、主要保障與分數。

#### Scenario: Show top three
- **WHEN** 使用者完成條件輸入並開啟推薦頁
- **THEN** 系統顯示 3 張方案卡片，第一張標示「最適合您」

#### Scenario: Fewer than three plans
- **WHEN** 符合類別的方案少於 3 個
- **THEN** 系統顯示所有可用方案，不顯示空白卡片

### Requirement: Recommendation reasons
每個推薦方案 SHALL 列出 2 到 4 條以使用者條件為依據的推薦原因（例如「月繳 NT$980，在您 NT$1,200 預算內」、「包含您要求的竊盜損失」），並至少列出 1 條需注意事項（例如「自負額較高」）。

#### Scenario: Reasons reference user input
- **WHEN** 使用者預算為 NT$1,200 且勾選竊盜損失
- **THEN** 推薦原因中出現預算比較與竊盜損失涵蓋說明

### Requirement: Recommendation without conditions
使用者尚未輸入條件就開啟推薦頁時，系統 SHALL 引導使用者先完成條件輸入，而不是顯示空結果。

#### Scenario: No conditions yet
- **WHEN** 從未輸入條件的使用者開啟推薦頁
- **THEN** 系統顯示說明與「開始輸入條件」按鈕

### Requirement: Act on recommendation
每張推薦卡片 SHALL 提供「加入比較」、「收藏」與「查看詳細比較」動作。

#### Scenario: Go to comparison
- **WHEN** 使用者點擊推薦卡片的「查看詳細比較」
- **THEN** 系統開啟比較頁並預先勾選該方案
