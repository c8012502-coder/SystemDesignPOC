# Spec Delta

## Purpose

首頁以深色紅調的動畫敘事展示網站提供的保險類別，讓使用者在動畫結束後透過滑鼠停留了解各險種並進入比價流程，同時保留原首頁說明流程與付費模式的內容區塊。

## ADDED Requirements

### Requirement: Dark home page
首頁 SHALL 整頁使用深色配色：背景 #0a0a0a、主要文字 #fdf8f3、強調與主要按鈕 #dc2626、連線 #d4c5b9；標語中的「保險」兩字 MUST 以 #dc2626 顯示。

#### Scenario: Open home page
- **WHEN** 使用者開啟首頁
- **THEN** 頁面背景為深色，標語中的「保險」為紅色

### Requirement: Animated category showcase
首頁最上方 SHALL 以全螢幕動畫區取代原 Hero 與「產險類別導覽」區塊，依序播放：(1) 旅平險、汽車險、機車險、醫療險、壽險 5 張類別卡片於中央依序逐層往上堆疊，每張間隔至少 0.5 秒，後進場的卡片 MUST 疊在先前卡片的上層；(2) 「INSUREWISE」文字以白色筆劃由左至右書寫後填滿白色；(3) 品牌文字移往左上角並淡出，卡片散開到畫面右側，米色虛線從中心連到每張卡片且彼此不交錯；(4) 左側標語逐字出現，說明文字與「開始比價」按鈕淡入；(5) 卡片轉為灰階。整段動畫 MUST 在 7 秒內完成。

#### Scenario: Animation sequence
- **WHEN** 使用者開啟首頁並等待動畫播放
- **THEN** 依序看到卡片一張一張往上疊（後來的在上層）、白色品牌文字由左至右寫出、卡片散開與連線、標語逐字出現，最後卡片呈灰階

#### Scenario: Start button
- **WHEN** 動畫結束後使用者點擊「開始比價」
- **THEN** 系統進入保險選擇頁

### Requirement: Category details revealed on hover after animation
類別卡片的險種名稱與說明 SHALL 只在動畫結束後、滑鼠停留在該卡片上時顯示；停留時卡片 MUST 還原為彩色並以紅色邊框強調。動畫播放期間停留滑鼠 MUST NOT 顯示險種內容。

#### Scenario: Hover before animation ends
- **WHEN** 動畫尚未結束時使用者將滑鼠移到卡片上
- **THEN** 卡片不顯示險種名稱與說明

#### Scenario: Hover after animation ends
- **WHEN** 動畫結束後使用者將滑鼠停在「醫療險」卡片上
- **THEN** 該卡片轉為彩色並顯示「醫療險」名稱、英文標籤與一句說明，其他卡片維持灰階

#### Scenario: Leave card
- **WHEN** 使用者將滑鼠移開卡片
- **THEN** 卡片回到灰階並隱藏險種內容

### Requirement: Category card navigation
動畫結束後點擊類別卡片 SHALL 進入該險種的條件輸入頁；卡片 MUST 可用鍵盤聚焦，聚焦時與滑鼠停留有相同的顯示效果，按 Enter 進入。

#### Scenario: Click a card
- **WHEN** 動畫結束後使用者點擊「壽險」卡片
- **THEN** 系統進入壽險的條件輸入頁

#### Scenario: Keyboard focus
- **WHEN** 使用者以 Tab 聚焦到「汽車險」卡片並按 Enter
- **THEN** 卡片聚焦時顯示險種內容，按 Enter 後進入汽車險條件輸入頁

### Requirement: Touch and small screens
在無滑鼠懸停能力的裝置或寬度小於 1024px 的畫面上，動畫結束後卡片 SHALL 排列在標語下方，並直接顯示險種名稱（不依賴懸停）；卡片尺寸 MUST 縮小到不造成水平捲動。

#### Scenario: Phone view
- **WHEN** 使用者以 375px 寬的手機開啟首頁並等待動畫結束
- **THEN** 卡片排列在標語下方、每張都顯示險種名稱，頁面沒有水平捲動

### Requirement: Reduced motion
當使用者的系統設定為「減少動態效果」時，首頁 SHALL 直接顯示動畫結束後的狀態，不播放堆疊、筆劃、散開與逐字動畫。

#### Scenario: Reduced motion enabled
- **WHEN** 使用者開啟減少動態效果後開啟首頁
- **THEN** 立即看到散開後的卡片、標語與按鈕，滑鼠停留即可顯示險種內容

### Requirement: Preserved home sections
首頁動畫區下方 SHALL 保留原有的「不用反覆填資料、切換頁面」、「精選方案比價」、「先免費比較，再決定要不要付費」三個區塊的內容與連結，只調整為深色配色。

#### Scenario: Scroll below showcase
- **WHEN** 使用者在首頁往下捲動
- **THEN** 依序看到「不用反覆填資料、切換頁面」、「精選方案比價」、「先免費比較，再決定要不要付費」，其中的按鈕與方案連結仍可使用
