# Design

## Context

- 專案目前只有設計稿（`首頁.txt`，內含 5 頁 SuperDesign HTML：Tailwind CDN + petite-vue + Iconify + League Spartan）與需求（`需求.txt`），沒有任何程式碼。動機見 proposal.md - Why。
- 已與使用者確認：前端採 Vue 3 + Vite + Tailwind；類別改為產險；付費對象是比較報告（本站不賣保單）；後端在前端原型完成後再設計與串接。
- 需求見 `specs/` 下 9 個 capability。

## Goals / Non-Goals

**Goals:**
- 做出可完整操作的前端原型：選類別 → 輸入條件 → 比較／篩選／排序 → 推薦 → 決策輔助 → 購買報告 → 會員中心。
- 視覺忠於設計稿（色彩、字體、圓角、動畫、導覽、頁尾、AI 助手）。
- 所有資料存取經過單一資料服務層，之後換成後端 API 只需改這一層。
- 核心計算邏輯（篩選、排序、推薦計分、理賠試算）有單元測試。

**Non-Goals:**
- 真實後端、資料庫、真實登入驗證、真實金流。
- 真實保險商品資料蒐集（原型使用虛構公司與模擬資料）。
- 真正的 AI 對話（AI 助手為規則式回覆）。
- 伺服器端渲染、SEO、多語系。

## Decisions

### D1. 專案結構：`frontend/` 子目錄
前端放在 `frontend/`，之後後端放 `backend/`，兩者獨立建置。比放在根目錄更利於之後前後端分工與部署。

```
frontend/
  src/
    main.js, App.vue, router.js
    styles/main.css          # Tailwind + 設計稿自訂樣式（luxury-ease、utility-label…）
    components/
      layout/   AppNav, AppFooter, AiAssistant, MockDataBanner
      ui/       FilterPill, TermLink, TermModal, SourceInfo, LockedContent, FavoriteButton, StepIndicator
      compare/  CompareTable, CompareFilters
      decision/ DiffSummary, ProsCons, ClaimSimulator
    views/      Home, Select, Quote, Compare, Recommend, Decision, Checkout, CheckoutSuccess,
                Member, Report, Login, Glossary, DataSources, NotFound
    stores/     conditions, entitlements, auth, library   (Pinia)
    services/   api.js           # 資料服務介面（目前呼叫 mock）
                mock/            # 模擬資料：categories, companies, plans, terms, scenarios
    logic/      filterSort.js, recommend.js, claimSim.js, diff.js   # 純函式，可單元測試
  tests/        *.test.js (Vitest)
```

### D2. 技術選擇
- **Vue 3（`<script setup>`，JavaScript）**：設計稿用 petite-vue，語法可直接搬；選 JS 而非 TS 以降低課程團隊門檻，資料結構以 JSDoc 註解說明。
- **Vue Router**（history 模式）處理頁面；**Pinia** 管理跨頁狀態。
- **Tailwind CSS v4 + `@tailwindcss/vite`**：設計稿的任意值 class（`bg-[#f5ede6]/90`、`tracking-[0.4em]`）可原樣使用；設計稿 `<style>` 中的自訂 class 搬到 `main.css`。
- **@iconify/vue**：對應設計稿的 `iconify-icon`（lucide 圖示集）。
- **League Spartan** 透過 Google Fonts 載入；中文字以系統字型（Noto Sans TC / PingFang / 微軟正黑體）作為後備。
- **Vitest** 測試 `logic/` 與 stores。
- 替代方案：React（需改寫為 JSX）、純靜態 HTML（功能多後難維護）— 已由使用者決定不採用。

### D3. 路由對應設計稿

| 路徑 | 頁面 | 來源 |
|---|---|---|
| `/` | 首頁 | 設計稿 1（類別改產險、精選方案改產險） |
| `/select` | 保險選擇 | 設計稿 2（4 張產險卡片） |
| `/quote/:category` | 條件輸入（3 步驟） | 新頁，沿用設計稿樣式 |
| `/compare/:category` | 方案比較 | 設計稿 3（加篩選、排序、鎖定欄位、術語、來源） |
| `/recommend/:category` | 推薦 | 設計稿 4（加計分與原因） |
| `/decision/:category?plans=a,b,c` | 決策輔助 | 新頁 |
| `/checkout/:category` | 購買報告 | 設計稿 5（改為報告購買） |
| `/checkout/success/:orderId` | 付款成功 | 新頁 |
| `/member` | 會員中心（分頁） | 新頁 |
| `/reports/:id` | 報告檢視／列印 | 新頁 |
| `/login` | 登入／註冊 | 新頁 |
| `/glossary` | 保險知識庫 | 導覽既有項目 |
| `/data-sources` | 資料來源說明 | 新頁 |

需登入的路由（`/member`、`/reports/:id`、`/checkout/*` 的付款步驟）以 router guard 導向 `/login?redirect=...`。

### D4. 資料模型（模擬資料，亦作為未來 API 回應格式草案）

```js
Category { id: 'car'|'scooter'|'travel'|'fire', name, icon, description, highlights[], conditionFields[] }
Company  { id, name, rating }            // 虛構公司名稱
Plan {
  id, categoryId, companyId, name,
  premium: { monthly, yearly, estimated: bool, basis },      // basis: 估算依據
  coverages: { [coverageKey]: { included: bool, amount, deductible } },
  claimTerms: string[],      // 理賠條件（第 1 條免費，其餘付費）
  exclusions: string[],      // 除外條款（第 1 條免費，其餘付費）
  pros: string[], cons: string[],
  lifestyleTags: string[],   // 'commute','overseas','renter'...
  source: { name, type: 'official'|'regulator'|'estimate'|'mock', url, updatedAt }
}
Term { id, name, short, detail, example, related[], categoryIds[] }
Scenario { id, categoryId, name, defaultLoss, coverageKey, free: bool }
Conditions { categoryId, basics:{...}, budgetMin, budgetMax, requiredCoverages[], lifestyle[], riskLevel: 'low'|'mid'|'high' }
Order  { id, userId, categoryId, planIds[], conditionsSnapshot, amount: 99, paidAt }
```

每類別約 5–6 家虛構公司、6–8 個方案，保費依條件做簡單係數估算（例如汽車險 × 駕駛年齡係數 × 車價係數），標示 `estimated: true`。

### D5. 資料服務層 `services/api.js`
頁面與 store 只呼叫 `api.getCategories()`、`api.getPlans(categoryId, conditions)`、`api.getTerms()`、`api.getScenarios(categoryId)`、`api.createOrder(...)`、`api.login(...)` 等 async 函式。目前實作讀 `mock/` 並模擬延遲；之後改為 `fetch('/api/...')`，函式簽章不變。這份函式清單即後端 API 的初稿。

### D6. 狀態與保存
- `conditions` store：目前類別條件，寫入 `localStorage`（需求：重新整理不遺失、跨頁共用）。
- `auth` store：原型帳號存在 `localStorage`，密碼以 Web Crypto SHA-256 雜湊後保存（不存明碼；仍明確標示為示範，不具真實安全性）。
- `library` store：依使用者 id 分開保存已存比較、收藏。
- `entitlements` store：由訂單推得「已解鎖類別」；`isUnlocked(categoryId)` 供 `LockedContent` 元件判斷。
- 未來後端：這些 store 的保存改由 API 負責，store 介面不變。

### D7. 免費／付費內容呈現
單一 `LockedContent` 元件：未解鎖時顯示前 N 項＋模糊遮罩＋「解鎖完整報告」連結（帶 `?from=` 以便購買後返回）。解鎖單位為「類別」，購買一次即解鎖該類別所有付費內容。

### D8. 推薦計分（`logic/recommend.js`，純函式）
分數 = 預算符合 (40) + 必要保障涵蓋比例 (30) + 保額對應風險偏好 (20) + 生活型態標籤符合 (10)。每個加減分項同時產生一條原因字串，所以「原因」與「分數」永遠一致；扣分最多的項目產生「注意事項」。權重集中在常數，日後可調。

### D9. 理賠試算（`logic/claimSim.js`，純函式）
`理賠 = 未涵蓋 ? 0 : max(0, min(損失, 保額) − 自負額)`；`自付 = 損失 − 理賠`。回傳結果附原因（未涵蓋／達保額上限／扣除自負額）。

### D10. 術語標示
`TermLink` 元件包住術語文字，點擊開啟全域 `TermModal`（Pinia 或 provide/inject 控制開關）。模擬資料中的條款文字以 `{{term:deductible}}` 標記，渲染時轉為 `TermLink`，避免全文字串比對誤判。

### D11. 響應式比較表
桌機：完整表格，左欄 sticky。手機：同一表格水平捲動（左欄 sticky、方案欄最小寬 240px），上方篩選收合為「篩選」抽屜。保留「同一畫面」比較，不改成分頁切換。

## Risks / Trade-offs

- [模擬資料被誤認為真實商品] → 虛構公司名稱、全站模擬資料橫幅、資料來源標示 `mock`。
- [localStorage 帳號不安全] → 只作示範、密碼雜湊、頁面明示；不收集真實個資，後端階段換成正式驗證。
- [設計稿大字級（`hero-text: 8vw`）在手機過小或過大] → 以 `clamp()` 調整，各斷點實測。
- [前端計分與試算邏輯日後搬到後端時不一致] → 邏輯寫成無相依的純函式並有測試，後端可直接移植或以相同測試案例驗證。
- [Iconify 執行期向 CDN 取圖示，離線時無圖示] → 原型可接受；正式版再改為本地打包圖示集。
- [付費內容只在前端遮蔽，可被繞過] → 原型可接受；後端階段付費內容改由 API 依權限回傳。

## Migration Plan

全新專案，無既有系統。開發：`cd frontend && npm install && npm run dev`。後端階段依 D5 的函式清單定義 REST API，將 `services/api.js` 改為呼叫 API，並把 D6 的 localStorage 保存改為伺服器保存。

## Open Questions

- 正式版的保費資料來源（保險公司官網、公開資訊、合作資料）與更新頻率 — 後端階段決定，不影響原型。
- 報告正式定價與是否加入多類別方案 — 原型先用 NT$99/類別，數值集中在設定檔，可隨時調整。
