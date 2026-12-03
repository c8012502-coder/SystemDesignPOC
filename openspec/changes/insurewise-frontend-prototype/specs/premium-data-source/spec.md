# Spec Delta

## Purpose

讓使用者清楚看到每筆保費與條款資料的來源、更新日期與性質（官方公告、試算估計或模擬資料），以判斷資訊可信度。

## ADDED Requirements

### Requirement: Per-plan data source
每個方案 SHALL 記錄資料來源名稱、來源類型（保險公司官網公告、主管機關公開資料、本站估算、模擬資料）、來源網址（如有）與最後更新日期；比較表、推薦卡片、報告中的保費旁 MUST 顯示資訊圖示，點擊後顯示上述資訊。

#### Scenario: View source of a premium
- **WHEN** 使用者點擊比較表中某方案保費旁的資訊圖示
- **THEN** 系統顯示該保費的來源名稱、來源類型、更新日期與來源連結

### Requirement: Estimated premium label
當保費是依使用者條件估算而非官方定價時，系統 SHALL 在金額旁標示「估算」，並說明實際保費以保險公司核保為準。

#### Scenario: Estimated premium shown
- **WHEN** 方案保費為本站依條件估算
- **THEN** 金額旁顯示「估算」標籤，資訊視窗中說明以保險公司核保為準

### Requirement: Prototype mock data disclosure
原型階段所有方案資料為模擬資料，系統 SHALL 在比較頁、推薦頁、報告頁顯示「目前為模擬資料，非實際保險商品」提示。

#### Scenario: Mock data banner
- **WHEN** 使用者開啟比較頁
- **THEN** 頁面上方顯示模擬資料提示

### Requirement: Data source page
系統 SHALL 提供資料來源說明頁，列出所有資料來源、更新頻率與免責聲明，頁尾 MUST 有連結可前往。

#### Scenario: Open data source page
- **WHEN** 使用者點擊頁尾的「資料來源說明」
- **THEN** 系統顯示資料來源說明頁
