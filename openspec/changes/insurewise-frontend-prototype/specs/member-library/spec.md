# Spec Delta

## Purpose

讓使用者登入後可儲存比較結果、收藏保險方案，並隨時查閱過去付費取得的報告；原型階段帳號與資料保存在使用者的瀏覽器中。

## ADDED Requirements

### Requirement: Mock sign-in
系統 SHALL 提供登入／註冊頁，以電子郵件與密碼建立原型帳號（僅存在本機瀏覽器，不傳送至任何伺服器），並提供登出；頁面 MUST 標示此為示範登入。

#### Scenario: Register and sign in
- **WHEN** 使用者輸入電子郵件與至少 8 碼密碼並按「註冊」
- **THEN** 系統建立帳號、自動登入，導覽列顯示會員名稱

#### Scenario: Wrong password
- **WHEN** 使用者以錯誤密碼登入
- **THEN** 系統顯示「電子郵件或密碼錯誤」

### Requirement: Save comparison
已登入使用者 SHALL 可在比較頁按「儲存比較結果」，系統保存類別、條件、篩選、排序與勾選的方案，並可自訂名稱；未登入時 MUST 引導登入。

#### Scenario: Save and reopen comparison
- **WHEN** 使用者儲存一筆比較結果後，從會員中心點擊該筆
- **THEN** 系統開啟比較頁並還原當時的條件、篩選、排序與勾選方案

#### Scenario: Save when logged out
- **WHEN** 未登入使用者按「儲存比較結果」
- **THEN** 系統引導登入，登入後完成儲存並回到比較頁

### Requirement: Favorite plans
已登入使用者 SHALL 可在比較表、推薦卡片上以愛心圖示收藏或取消收藏方案，收藏狀態 MUST 在所有頁面一致。

#### Scenario: Favorite from recommendation
- **WHEN** 使用者在推薦卡片點擊愛心
- **THEN** 愛心變為實心，該方案出現在會員中心「收藏方案」，比較表中同一方案也顯示實心愛心

### Requirement: Member center
會員中心 SHALL 以分頁呈現「已存比較」、「收藏方案」、「我的報告」，每項可開啟或刪除（報告不可刪除），空清單時 MUST 顯示引導文字與前往比價按鈕。

#### Scenario: Empty favorites
- **WHEN** 沒有收藏的使用者開啟「收藏方案」分頁
- **THEN** 系統顯示「尚未收藏任何方案」與「開始比價」按鈕

#### Scenario: Delete saved comparison
- **WHEN** 使用者刪除一筆已存比較並確認
- **THEN** 該筆從清單移除

### Requirement: View purchased report
「我的報告」SHALL 列出所有已購報告（類別、購買日期、訂單編號），點擊後顯示完整報告，內容包含購買當時的條件、比較表全部欄位、優缺點分析、全部情境試算與資料來源；報告頁 MUST 可列印或另存為 PDF（透過瀏覽器列印）。

#### Scenario: Open past report
- **WHEN** 使用者在「我的報告」點擊一份汽車險報告
- **THEN** 系統顯示該報告完整內容，並提供「列印／另存 PDF」按鈕

#### Scenario: Report access requires ownership
- **WHEN** 使用者直接開啟不屬於目前帳號的報告網址
- **THEN** 系統顯示「找不到此報告或無權限檢視」
