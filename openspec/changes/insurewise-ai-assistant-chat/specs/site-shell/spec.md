# Spec Delta

## MODIFIED Requirements

### Requirement: Floating AI assistant
系統 SHALL 在每一頁右下角顯示 AI 助手按鈕，點擊後開啟對話視窗。頁面上的其他按鈕（例如首頁「問AI助手」）也 MUST 能開啟同一個視窗並直接開始推薦對話。

助手 MUST 支援以下兩種用法，並清楚標示為示範功能：
- 對話式推薦（見 `ai-assistant` 能力）；
- 規則式問答：被問到術語時回覆術語解釋，被問到付費時說明價格與內容。

使用者換頁時，對話內容 MUST 保留到關閉瀏覽器分頁為止。

#### Scenario: Ask a term
- **WHEN** 使用者開啟 AI 助手並輸入「什麼是自負額」
- **THEN** 助手回覆自負額的白話解釋並附上前往知識庫的連結

#### Scenario: Unknown question
- **WHEN** 使用者輸入助手無法辨識的問題
- **THEN** 助手回覆可協助的主題清單，並提供「幫我挑保險」按鈕

#### Scenario: Conversation kept across pages
- **WHEN** 使用者在對話中點擊「查看完整比較」，之後再開啟助手
- **THEN** 先前的對話與推薦結果仍在

## ADDED Requirements

### Requirement: Assistant hint bubble
AI 助手按鈕旁 SHALL 在助手關閉時顯示提示泡泡「不知道怎麼選？AI助手幫你選」：
- 在首頁，動畫結束後才出現；在其他頁面，進入約 1.5 秒後出現；
- 點擊泡泡 MUST 開啟助手並開始推薦對話；助手開著時不顯示泡泡；
- 關閉助手後，泡泡 MUST 再次出現；
- 泡泡 MUST 有關閉按鈕；按下後只在目前頁面隱藏，換頁後 MUST 再次出現。

#### Scenario: First visit
- **WHEN** 使用者開啟保險選擇頁
- **THEN** AI 助手按鈕旁出現「不知道怎麼選？AI助手幫你選」

#### Scenario: Reappear after closing the assistant
- **WHEN** 使用者點擊泡泡開啟助手，之後關閉助手
- **THEN** 泡泡再次出現

#### Scenario: Dismiss hint on one page
- **WHEN** 使用者點擊提示泡泡的關閉按鈕，之後前往保險知識庫
- **THEN** 目前頁面的泡泡消失，到保險知識庫後泡泡再次出現
