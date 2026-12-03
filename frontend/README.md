# NTNU INSUREWISE 前端原型

產險比價網站的前端原型（系統分析與設計 POC）。視覺沿用 SuperDesign 設計稿（`../首頁.txt`），功能依 `../需求.txt` 調整。規劃文件在 `../openspec/changes/insurewise-frontend-prototype/`。

> 所有保險公司、方案、保費皆為**虛構的模擬資料**。登入與付款皆為模擬，資料只存在瀏覽器 localStorage。

## 啟動

需要 Node.js 20 以上。

```bash
cd frontend
npm install
npm run dev      # 開發伺服器 http://localhost:5173
npm run test     # 單元＋頁面整合測試（Vitest）
npm run build    # 產出 dist/
npm run preview  # 預覽 build 結果
```

## 部署到 Vercel

- Root Directory 設為 `frontend`（`package.json` 在這裡；設錯會出現 `vite build exited with 127`）。
- Framework：Vite；Build Command：`npm run build`；Output Directory：`dist`。
- `vercel.json` 把 `/api/` 以外的路徑都導回 `index.html`，讓 `/compare/car` 等網址可以直接開啟或重新整理。`/api/` 保留給後端。

## 示範操作

| 項目 | 說明 |
|---|---|
| 帳號 | 在 `/login` 直接註冊任意 email＋8 碼以上密碼（只存在本機瀏覽器） |
| 付款成功 | 任意 16 碼卡號、MM/YY、3 碼 CVC；或選 LINE Pay／Apple Pay |
| 付款失敗 | 卡號 `4000-0000-0000-0002` |
| 報告價格 | NT$99／類別（`src/config.js` 的 `REPORT_PRICE`） |
| 清除所有資料 | 瀏覽器開發者工具 → Application → Local Storage → 刪除 `iw.*` |

## 目錄結構

```
src/
  main.js, App.vue, router.js      進入點、全站外框、路由（含登入檢查）
  config.js                        價格、模擬失敗卡號、免費顯示項數
  styles/main.css                  Tailwind＋設計稿自訂樣式（@layer components）
  directives/reveal.js             v-reveal 捲動淡入動畫
  services/
    api.js                         ★ 資料服務層：頁面只透過這裡取資料（見下方 API 清單）
    mock/                          模擬資料：類別、公司、方案、術語、事故情境
  logic/                           純函式（皆有測試）
    premium.js                     依條件估算保費
    filterSort.js                  篩選、排序、只顯示差異
    recommend.js                   推薦計分與推薦原因
    claimSim.js                    理賠試算
    diff.js                        保障差異摘要
    validate.js, text.js, assistant.js, format.js
  stores/                          Pinia：conditions、compare、auth、entitlements、library、catalog
  composables/useCategoryData.js   比較／推薦／決策／報告頁共用的資料載入
  components/
    layout/   AppNav, AppFooter, AiAssistant, MockDataBanner
    ui/       TermLink, TermModal, RichText, SourceInfo, LockedList, FavoriteButton,
              StepIndicator, ConditionSummary, FreeVsPaid
    compare/  CompareTable, CompareFilters
    decision/ DiffSummary, ProsCons, ClaimSimulator
  views/                           14 個頁面（見路由）
tests/                             Vitest：mockData、api、logic、stores、views（頁面整合）
```

## 路由

| 路徑 | 頁面 | 對應設計稿 |
|---|---|---|
| `/` | 首頁 | 設計稿 1（類別改為產險） |
| `/select` | 保險選擇 | 設計稿 2 |
| `/quote/:category` | 條件輸入（3 步驟） | 新增 |
| `/compare/:category` | 方案比較 | 設計稿 3 |
| `/recommend/:category` | 推薦 | 設計稿 4 |
| `/decision/:category?plans=a,b` | 決策輔助 | 新增 |
| `/checkout/:category` | 購買比較報告 | 設計稿 5（由「投保」改為「購買報告」） |
| `/checkout/success/:orderId` | 付款成功 | 新增 |
| `/member` | 會員中心（已存比較／收藏／我的報告） | 新增 |
| `/reports/:id` | 報告檢視與列印 | 新增 |
| `/login`、`/glossary`、`/data-sources` | 登入、保險知識庫、資料來源說明 | 新增 |

`category` 為 `car`（汽車險）、`scooter`（機車險）、`travel`（旅平險）、`fire`（住宅火險）。

## 後端 API 初稿（`src/services/api.js`）

後端完成後，把每個函式內容改成 `fetch` 呼叫，函式名稱與回傳格式不變，頁面不需修改。

| 函式 | 建議端點 | 說明 |
|---|---|---|
| `getCategories()` | `GET /api/categories` | 類別與條件欄位定義 |
| `getCategory(id)` | `GET /api/categories/:id` | |
| `getCompanies()` | `GET /api/companies` | |
| `getPlans(categoryId, basics)` | `GET /api/plans?category=&...` | 回傳含估算保費 `premium`、`totalCoverage`、`company` |
| `getFeaturedPlans()` | `GET /api/plans/featured` | 首頁精選 |
| `getTerms()` | `GET /api/terms` | 術語白話解釋 |
| `getScenarios(categoryId)` | `GET /api/scenarios?category=` | 事故情境 |
| `getDataSources()` | `GET /api/data-sources` | 各公司資料來源與更新日期 |
| `register / login` | `POST /api/auth/register`、`/login` | 正式版改為伺服器驗證 |
| `getLibrary / saveLibrary` | `GET/PUT /api/me/library` | 已存比較與收藏 |
| `createOrder(...)` | `POST /api/orders` | 正式版串接金流 |
| `getOrders / getOrder` | `GET /api/me/orders[/:id]` | 僅能讀取自己的訂單 |

注意：原型的付費內容只在前端遮蔽。正式版應由 API 依購買權限決定是否回傳完整理賠條件、除外條款、優缺點與試算。

## 需求對照

| # | 需求 | 實作位置 | 驗證 |
|---|---|---|---|
| 1 | 簡單步驟輸入條件，不重複填寫 | `/quote` 3 步驟；`conditions` store 存 localStorage，比較／推薦／決策／報告共用 | `stores.test.js`、`views.test.js` 主流程 |
| 2 | 同畫面並排比較保費、保額、理賠條件、除外條款 | `CompareTable`（單一表格、左欄固定、手機水平捲動） | `views.test.js`；375／768／1280px 截圖檢查 |
| 3 | 依預算、保額、公司、保障項目篩選，自訂排序 | `CompareFilters`、`filterSort.js`、「只顯示差異」 | `logic.test.js`、`views.test.js` |
| 4 | 術語點擊看白話解釋與案例 | `TermLink`／`TermModal`、`/glossary`（12 個術語） | `views.test.js`（點擊不離開頁面、搜尋） |
| 5 | 依預算、生活型態、風險推薦並說明原因 | `recommend.js` 計分，原因與分數同源；`/recommend` | `logic.test.js`、`views.test.js` |
| 6 | 付費前免費體驗，清楚知道解鎖內容與費用 | `FreeVsPaid` 對照表、範例報告預覽、NT$99「無其他費用」、`LockedList` | `views.test.js`（鎖定→付款→解鎖、不重複收費） |
| 7 | 看得到保費資料來源 | `SourceInfo`（來源、類型、日期、估算說明）、`/data-sources`、模擬資料橫幅 | `views.test.js` |
| 8 | 手機／平板／電腦操作；儲存比較、收藏、查閱已購報告 | 響應式版面；`/member` 三分頁；`/reports/:id` 可列印 | `stores.test.js`、`views.test.js`；截圖檢查 |
| 9 | 差異摘要、優缺點、事故情境理賠試算 | `/decision`：`DiffSummary`、`ProsCons`、`ClaimSimulator` | `logic.test.js`、`views.test.js` |

主流程（條件輸入 → 比較篩選排序 → 術語 → 推薦 → 決策 → 登入 → 付款失敗／成功 → 解鎖 → 報告 → 會員中心）由 `tests/views.test.js` 在 jsdom 中自動走過。版面則以 headless Chrome 在 375／768／1280px 截圖檢查。
