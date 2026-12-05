# Spec Delta

## ADDED Requirements

### Requirement: Page theme with gradual transition
首頁 SHALL 使用深色主題，其他所有頁面使用米色主題。在兩種主題的頁面之間切換時，頁面背景、文字、導覽列、頁尾與 AI 助手的顏色 MUST 在約 0.8 秒內漸變，不得瞬間切換；同主題頁面之間切換時配色不變。

#### Scenario: Leave dark home page
- **WHEN** 使用者在首頁點擊「開始比價」進入保險選擇頁
- **THEN** 背景由深色逐漸轉為米色，過程中沒有瞬間的顏色跳變

#### Scenario: Return to home page
- **WHEN** 使用者從比較頁點擊品牌名稱回到首頁
- **THEN** 背景由米色逐漸轉為深色

#### Scenario: Reduced motion
- **WHEN** 使用者開啟減少動態效果並在首頁與其他頁面之間切換
- **THEN** 配色直接切換為目標主題，不播放漸變

### Requirement: Dark variants of shell components
在深色主題頁面上，導覽列 SHALL 使用深色半透明背景與淡奶白文字，目前頁面與「開始比價」按鈕以紅色強調；頁尾 MUST 使用深色背景並保留「本網站僅提供比較資訊，不販售保單」聲明；AI 助手按鈕 MUST 使用紅色或深色樣式以在深色背景上清楚可見。導覽列連結項目 MUST 與米色主題相同。

#### Scenario: Navigation on home page
- **WHEN** 使用者在首頁
- **THEN** 導覽列為深色樣式，連結項目與其他頁面相同，且所有文字清楚可讀

#### Scenario: Footer on home page
- **WHEN** 使用者捲動到首頁底部
- **THEN** 頁尾為深色並顯示不販售保單聲明
