# Spec Delta

## Purpose

讓使用者在付費前先免費體驗基本比較功能，清楚知道付費後可解鎖哪些資訊、價格多少、是否有其他費用，並能完成購買比較報告的流程（原型階段為模擬付款）。本網站不販售保單。

## ADDED Requirements

### Requirement: Free vs paid comparison
系統 SHALL 提供「免費 vs 完整報告」說明區塊（出現在比較頁與購買頁），逐項列出免費可用功能（類別條件輸入、方案並排比較的保費與保障、篩選排序、術語解釋、推薦與原因、差異摘要、第 1 個情境試算）與付費解鎖內容（完整理賠條件、完整除外條款、全部優缺點分析、全部情境試算、可下載報告、永久保存於會員中心）。

#### Scenario: See what unlocks
- **WHEN** 使用者點擊任一「解鎖完整報告」連結
- **THEN** 系統顯示購買頁，頁面上方列出免費與付費內容對照表

### Requirement: Transparent pricing
購買頁 SHALL 顯示單一類別比較報告的價格（原型定價 NT$99，一次付費），並明確說明「一次付費、無訂閱、無其他隱藏費用」；本網站不收取保單費用，投保需另向保險公司辦理。

#### Scenario: Price and no extra fees shown
- **WHEN** 使用者開啟購買頁
- **THEN** 頁面顯示 NT$99、「一次付費，無其他費用」與「本站不販售保單」說明

### Requirement: Free preview of report
購買頁 SHALL 顯示一份範例報告預覽（部分內容模糊處理），讓使用者在付費前了解報告樣貌。

#### Scenario: Preview before paying
- **WHEN** 使用者在購買頁點擊「預覽範例報告」
- **THEN** 系統顯示報告前段內容，其餘段落以模糊遮罩呈現

### Requirement: Checkout form
購買流程 SHALL 要求使用者已登入（未登入時先引導登入並於登入後返回），確認購買的類別與勾選的方案、填寫收據電子郵件、選擇付款方式（信用卡、LINE Pay、Apple Pay，皆為模擬），並勾選同意服務條款；任一必填未完成時 MUST 停用「確認付款」按鈕。

#### Scenario: Not logged in
- **WHEN** 未登入的使用者點擊「購買完整報告」
- **THEN** 系統先顯示登入頁，登入完成後回到購買頁

#### Scenario: Terms not accepted
- **WHEN** 使用者未勾選同意服務條款
- **THEN** 「確認付款」按鈕為停用狀態

### Requirement: Mock payment result
原型階段付款 SHALL 為模擬：按下「確認付款」後顯示處理中狀態，接著顯示成功頁，包含訂單編號、金額、購買時間與「查看報告」按鈕；成功後該類別的付費內容 MUST 立即解鎖，報告存入會員中心。

#### Scenario: Successful mock payment
- **WHEN** 使用者完成表單並按「確認付款」
- **THEN** 系統顯示成功頁與訂單編號，返回比較頁時完整除外條款已可檢視

#### Scenario: Simulated payment failure
- **WHEN** 使用者以模擬失敗卡號 4000-0000-0000-0002 付款
- **THEN** 系統顯示付款失敗訊息，不解鎖內容，可重新嘗試

### Requirement: No double charge
已購買某類別報告的使用者再次進入該類別購買頁時，系統 SHALL 顯示「您已擁有此報告」與查看按鈕，而非再次收費。

#### Scenario: Already purchased
- **WHEN** 已購買汽車險報告的使用者開啟汽車險購買頁
- **THEN** 系統顯示「您已擁有此報告」與「查看報告」按鈕
