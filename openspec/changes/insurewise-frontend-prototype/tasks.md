# Tasks

## 1. 專案建置

- [x] 1.1 在 `frontend/` 以 Vite 建立 Vue 3 (JavaScript) 專案，安裝 vue-router、pinia、tailwindcss、@tailwindcss/vite、@iconify/vue、vitest；驗證 `npm run dev` 可啟動且 `npm run test` 可執行（空測試通過）
- [x] 1.2 建立 `src/styles/main.css`：載入 Tailwind、League Spartan 與中文字型後備，搬入設計稿自訂樣式（luxury-ease、utility-label、btn-luxury、btn-outline、finfo-filter-pill、triangle-pointer、grayscale-reveal、reveal-up、selection-card、input-field、custom-checkbox），hero 字級改用 clamp()；驗證範例頁面樣式與設計稿一致
- [x] 1.3 建立 `router.js`（design D3 所有路由、登入 guard、404）與 `v-reveal` 指令（IntersectionObserver 加 `active`）；驗證每個路由可開啟對應的空白頁面，未知路徑顯示 NotFound

## 2. 模擬資料與資料服務層

- [x] 2.1 建立 `services/mock/`：4 個產險類別（含條件欄位定義）、5–6 家虛構產險公司、每類別 6–8 個方案（含 coverages、claimTerms、exclusions、pros、cons、lifestyleTags、source）、≥10 個術語、每類別 3 個事故情境；驗證資料格式符合 design D4（寫一個 Vitest 檢查每個方案欄位齊全、每類別至少 6 方案）
- [x] 2.2 實作 `services/api.js`（getCategories、getPlans 含保費估算係數、getTerms、getScenarios、createOrder 含模擬失敗卡號、login/register），回傳 Promise 並模擬延遲；以 Vitest 驗證保費估算隨條件變化且標記 `estimated`、失敗卡號會 reject

## 3. 全站外框（site-shell）

- [x] 3.1 實作 AppNav（桌機連結、啟用狀態、手機選單、登入狀態顯示）與 AppFooter（連結、資料來源說明連結、「本網站不販售保單」聲明），套用於 App.vue；驗證在 375/768/1280px 下無水平捲動、選單可開合
- [x] 3.2 實作 AiAssistant 浮動視窗與規則式回覆（術語 → 解釋＋知識庫連結；推薦／比價 → 引導連結；其他 → 可協助主題清單），標示示範功能；以 Vitest 驗證回覆規則函式三種情況
- [x] 3.3 實作 MockDataBanner 與 NotFound 頁；驗證比較頁出現橫幅、亂打網址顯示 404

## 4. 類別選擇與條件輸入（insurance-search）

- [x] 4.1 建立 `conditions` store（保存至 localStorage、依類別保存、清除）；以 Vitest 驗證寫入後重建 store 仍可讀回
- [x] 4.2 改寫首頁（設計稿 1）：Hero、產險類別導覽、精選方案、推薦組合改為產險內容並連到對應路由；驗證所有按鈕導向正確頁面
- [x] 4.3 實作保險選擇頁（設計稿 2）：4 張產險類別卡片、「不確定選哪種」區塊；驗證點擊卡片進入 `/quote/:category`
- [x] 4.4 實作條件輸入頁：StepIndicator、3 步驟表單（依類別動態欄位）、上一步保留值、驗證錯誤訊息（必填、預算上下限）；以 Vitest 驗證驗證函式，並手動驗證完成後進入比較頁、從比較頁「修改條件」可帶回原值

## 5. 方案比較（plan-comparison、premium-data-source、term-glossary）

- [x] 5.1 實作 `logic/filterSort.js`（預算、最低保額、公司複選、必要保障、四種排序、只顯示差異列計算）；以 Vitest 驗證各篩選、排序與「無結果」情況
- [x] 5.2 實作 CompareFilters（桌機側欄／手機抽屜、符合筆數、清除篩選）與條件摘要列
- [x] 5.3 實作 CompareTable（設計稿 3 視覺）：保費、保額、保障項目勾叉、自負額、理賠條件、除外條款同表呈現，sticky 左欄、手機水平捲動、勾選 2–4 方案、「協助我決定」按鈕啟用規則；手動驗證 375px 與 1280px 版面
- [x] 5.4 實作 SourceInfo（保費旁資訊圖示＋來源彈窗、「估算」標籤）與資料來源說明頁；驗證點擊圖示顯示來源名稱、類型、日期、連結
- [x] 5.5 實作 TermLink、TermModal（白話解釋、案例、相關術語切換）與 `{{term:id}}` 文字渲染；在比較表中套用並驗證點擊不離開頁面
- [x] 5.6 實作知識庫頁（類別篩選、關鍵字搜尋、無結果提示）；以 Vitest 驗證搜尋函式

## 6. 付費權限與購買報告（report-purchase）

- [x] 6.1 建立 `entitlements` store 與 LockedContent 元件（前 N 項＋模糊＋解鎖連結帶 `from`）；套用到比較表的理賠條件、除外條款；以 Vitest 驗證 `isUnlocked` 依訂單判斷
- [x] 6.2 改寫結帳頁（設計稿 5）為購買報告頁：免費 vs 付費對照表、NT$99 與「無其他費用／不販售保單」說明、範例報告預覽（模糊）、已購買時顯示「您已擁有此報告」
- [x] 6.3 實作付款表單（類別與方案確認、收據 email、三種模擬付款方式、條款勾選啟用按鈕）、處理中狀態、失敗卡號訊息、成功頁（訂單編號、金額、時間、查看報告）；手動驗證付款後回比較頁除外條款已完整顯示

## 7. 推薦（plan-recommendation）

- [x] 7.1 實作 `logic/recommend.js`（design D8 計分、原因與注意事項產生）；以 Vitest 驗證超預算方案分數較低、同條件結果相同、原因引用使用者預算與保障項目
- [x] 7.2 實作推薦頁（設計稿 4 視覺）：前 3 名卡片、「最適合您」標籤、原因與注意事項、保費來源圖示、加入比較／收藏／查看詳細比較、無條件時引導輸入；手動驗證少於 3 方案時不顯示空卡

## 8. 決策輔助（decision-support）

- [x] 8.1 實作 `logic/diff.js`（只列不同項目＋保費差額）與 `logic/claimSim.js`（design D9）；以 Vitest 驗證未涵蓋＝0、保額上限、自負額扣除、無效金額
- [x] 8.2 實作決策輔助頁：DiffSummary、ProsCons（未解鎖只顯示各 1 條）、ClaimSimulator（第 1 情境免費、其餘鎖定、金額輸入驗證、估算免責說明）；手動驗證免費／已購兩種狀態

## 9. 會員功能（member-library）

- [x] 9.1 建立 `auth` store 與登入／註冊頁（SHA-256 雜湊密碼、錯誤訊息、示範登入標示、登入後依 `redirect` 返回）；以 Vitest 驗證註冊、錯誤密碼、登出
- [x] 9.2 建立 `library` store：儲存比較（條件＋篩選＋排序＋勾選方案＋名稱）、收藏切換、刪除；FavoriteButton 套用到比較表與推薦卡片；以 Vitest 驗證依使用者分開保存與還原
- [x] 9.3 實作會員中心頁（已存比較、收藏方案、我的報告三分頁、空狀態、刪除確認）；驗證點擊已存比較可完整還原比較頁狀態
- [ ] 9.4 實作報告檢視頁（購買時條件快照、完整比較表、優缺點、全部情境試算、資料來源、列印樣式 `@media print`、無權限提示）；手動驗證列印預覽版面正確

## 10. 整合驗證

- [x] 10.1 手動走完主流程（首頁 → 選汽車險 → 條件輸入 → 比較篩選排序 → 點術語 → 推薦 → 決策輔助 → 登入 → 購買 → 會員中心看報告），對照 需求.txt 9 項逐條確認，將結果記錄於 `frontend/README.md` 的「需求對照」表
- [x] 10.2 在 375px、768px、1280px 三種寬度走一次主流程並修正版面問題；執行 `npm run test` 與 `npm run build` 皆成功
- [x] 10.3 撰寫 `frontend/README.md`：啟動方式、目錄結構、模擬帳號／失敗卡號、`services/api.js` 函式清單（作為後端 API 初稿）

## Workflow follow-up

- 前端原型經使用者確認後，另開變更設計後端 API 並串接（以 `services/api.js` 函式清單為起點）。
- 審核通過後封存此變更（archive）。
