# Spec Delta

## Purpose

提供 NTNU INSUREWISE 全站共用的外框：導覽列、頁尾、浮動 AI 助手、頁面路由與響應式版面，讓使用者在手機、平板、電腦上都能完成所有流程。

## ADDED Requirements

### Requirement: Global navigation
系統 SHALL 在每一頁頂端顯示固定導覽列，包含品牌名稱（連回首頁）、「保險比價」、「保險選擇」、「保險知識庫」、「會員中心」連結，以及「開始比價」主要按鈕；目前所在頁面的連結 MUST 有視覺上的啟用狀態。

#### Scenario: Navigate from any page
- **WHEN** 使用者在任一頁點擊導覽列的「保險知識庫」
- **THEN** 系統顯示知識庫頁，且導覽列中「保險知識庫」呈現啟用狀態

#### Scenario: Brand link returns home
- **WHEN** 使用者點擊導覽列的品牌名稱
- **THEN** 系統顯示首頁

### Requirement: Mobile navigation menu
在寬度小於 1024px 的螢幕上，系統 SHALL 將導覽連結收合為選單按鈕，點擊後展開完整連結清單。

#### Scenario: Open menu on phone
- **WHEN** 使用者在 375px 寬的螢幕點擊選單按鈕
- **THEN** 系統展開所有導覽連結，點擊任一連結後選單自動收合並切換頁面

### Requirement: Responsive layout
所有頁面 SHALL 在 375px、768px、1280px 寬度下無水平捲動（比較表格容器內的水平捲動除外），文字與按鈕可正常閱讀與點擊。

#### Scenario: Phone width
- **WHEN** 使用者以 375px 寬度瀏覽任一頁
- **THEN** 頁面本體不出現水平捲軸，卡片改為單欄排列

### Requirement: Global footer
系統 SHALL 在每一頁底部顯示頁尾，包含方案類別、客戶服務、關於我們連結，以及資料來源說明連結與「本網站不販售保單」聲明。

#### Scenario: Footer disclaimer visible
- **WHEN** 使用者捲動到任一頁底部
- **THEN** 頁尾顯示「本網站僅提供比較資訊，不販售保單」聲明

### Requirement: Floating AI assistant
系統 SHALL 在每一頁右下角顯示 AI 助手按鈕，點擊後開啟對話視窗；原型階段助手 MUST 以預設規則回覆（例如被問到術語時回覆術語解釋、被問到推薦時引導至推薦頁），並清楚標示為示範功能。

#### Scenario: Ask about a term
- **WHEN** 使用者開啟 AI 助手並輸入「什麼是自負額」
- **THEN** 助手回覆自負額的白話解釋並附上前往知識庫的連結

#### Scenario: Unknown question
- **WHEN** 使用者輸入助手無法辨識的問題
- **THEN** 助手回覆可協助的主題清單

### Requirement: Unknown route handling
系統 SHALL 對不存在的網址顯示找不到頁面的提示與返回首頁按鈕。

#### Scenario: Invalid URL
- **WHEN** 使用者開啟不存在的路徑
- **THEN** 系統顯示「找不到頁面」與返回首頁按鈕
