# Spec Delta

## Purpose

讓使用者在同一個畫面並排比較各家產險公司方案的保費、保障額度、理賠條件與除外條款，並可依預算、保障額度、保險公司、保障項目篩選及自訂排序。

## ADDED Requirements

### Requirement: Side-by-side comparison table
比較頁 SHALL 以表格並排呈現所選類別中符合條件的方案，每欄一個方案（顯示保險公司與方案名稱），每列一個比較維度，至少包含：月繳／年繳保費、主要保障額度、各保障項目是否涵蓋、自負額、理賠條件、除外條款。所有維度 MUST 在同一頁內呈現，不需切換頁面。

#### Scenario: View all dimensions at once
- **WHEN** 使用者完成汽車險條件輸入後進入比較頁
- **THEN** 系統在同一表格中顯示每個方案的保費、保障額度、保障項目、自負額、理賠條件與除外條款

#### Scenario: Sticky labels while scrolling
- **WHEN** 使用者在窄螢幕水平捲動比較表格
- **THEN** 左側比較維度欄位固定不動，方案欄位可捲動

### Requirement: Filter plans
系統 SHALL 提供篩選條件：保費預算範圍、最低保障額度、保險公司（可複選）、必須包含的保障項目（可複選）；篩選變更後結果 MUST 立即更新並顯示符合筆數。

#### Scenario: Filter by company
- **WHEN** 使用者在保險公司篩選中只勾選兩家公司
- **THEN** 表格只顯示這兩家公司的方案，且顯示符合筆數

#### Scenario: Filter by required coverage
- **WHEN** 使用者勾選「必須包含：竊盜損失」
- **THEN** 未涵蓋竊盜損失的方案從表格中移除

#### Scenario: No results
- **WHEN** 篩選條件導致沒有任何方案符合
- **THEN** 系統顯示「沒有符合條件的方案」與「清除篩選」按鈕

### Requirement: Sort plans
系統 SHALL 允許使用者依保費（低到高、高到低）、保障額度（高到低）、推薦分數（高到低）排序，預設依推薦分數排序。

#### Scenario: Sort by premium ascending
- **WHEN** 使用者選擇「保費由低到高」
- **THEN** 方案欄位依保費由低到高重新排列

### Requirement: Highlight differences
系統 SHALL 提供「只顯示差異」切換，開啟時隱藏所有方案數值相同的列。

#### Scenario: Toggle differences only
- **WHEN** 使用者開啟「只顯示差異」且所有方案都涵蓋「強制險」
- **THEN** 「強制險」列被隱藏

### Requirement: Pick plans to compare
系統 SHALL 允許使用者勾選 2 到 4 個方案進入決策輔助；少於 2 個時決策輔助按鈕 MUST 停用。

#### Scenario: Select plans for decision
- **WHEN** 使用者勾選 3 個方案並點擊「協助我決定」
- **THEN** 系統開啟決策輔助頁，內容只針對這 3 個方案

#### Scenario: Too few selected
- **WHEN** 使用者只勾選 1 個方案
- **THEN** 「協助我決定」按鈕為停用狀態並提示至少選 2 個

### Requirement: Locked premium content in comparison
比較表中屬付費內容的欄位（完整理賠條件、完整除外條款）在未解鎖時 SHALL 只顯示摘要並標示鎖頭圖示與「解鎖完整報告」連結；免費欄位（保費、保障額度、保障項目、自負額）MUST 完整顯示。

#### Scenario: Free user sees summary
- **WHEN** 未購買報告的使用者查看除外條款列
- **THEN** 每格只顯示前 1 項除外條款與「解鎖完整報告」連結

#### Scenario: Paid user sees full content
- **WHEN** 已購買該類別比較報告的使用者查看除外條款列
- **THEN** 每格顯示完整的除外條款清單
