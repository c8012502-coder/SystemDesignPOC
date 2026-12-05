# NTNU INSUREWISE 前端原型

保險比價網站的前端原型（系統分析與設計 POC）。視覺沿用 SuperDesign 設計稿（`../首頁.txt`；首頁改用深色紅調設計 `../改動程式碼參考.txt`、規範 `../改動需求.txt`），功能依 `../需求.txt` 調整。規劃文件在 `../openspec/changes/`（`insurewise-frontend-prototype`、`insurewise-dark-home-animation`、`insurewise-ai-assistant-chat`）。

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
    assistantFlow.js               AI 助手對話式推薦（狀態機）
    validate.js, text.js, assistant.js, format.js
  stores/                          Pinia：conditions、compare、auth、entitlements、library、catalog、assistant
  composables/useCategoryData.js   比較／推薦／決策／報告頁共用的資料載入
  components/
    layout/   AppNav, AppFooter, AiAssistant, MockDataBanner
    ui/       TermLink, TermModal, RichText, SourceInfo, LockedList, FavoriteButton,
              StepIndicator, ConditionSummary, FreeVsPaid
    compare/  CompareTable, CompareFilters
    decision/ DiffSummary, ProsCons, ClaimSimulator
  components/home/CategoryShowcase.vue  首頁動畫展示
  views/                           14 個頁面（見路由）
tests/                             Vitest：mockData、api、logic、stores、views（頁面整合）
```

## 路由

| 路徑 | 頁面 | 對應設計稿 |
|---|---|---|
| `/` | 首頁（深色動畫展示＋如何運作、精選方案、免費體驗） | 智慧聯網紅調精製版（draft 9dca8d46） |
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

`category` 為 `car`（汽車險）、`scooter`（機車險）、`travel`（旅平險）、`fire`（住宅火險）、`health`（醫療險，實支實付）、`life`（壽險，定期壽險）。汽機車、旅平、火險由虛構產險公司承保，醫療險與壽險由虛構人壽公司承保。

## 首頁動畫與主題

- `components/home/CategoryShowcase.vue`：卡片每 0.55 秒一張逐層往上堆疊＋INSUREWISE 白色筆劃由左至右書寫 → 4.3 秒散開、米色虛線連線、標語逐字 → 5.8 秒轉灰階 → 6.6 秒結束。結束後滑鼠停留（或鍵盤聚焦）卡片才還原彩色並顯示險種內容，點擊進入該險種條件輸入。左側按鈕為「問AI助手」（開啟助手並開始推薦對話），旁邊有「或自行比較 →」連到保險選擇頁。
- 首頁動畫展示 5 種險種（旅平、汽車、機車、醫療、壽險，依設計稿）；住宅火險在保險選擇頁。
- 寬度 < 1024px 或觸控裝置：動畫後卡片排成標語下方的格線，直接顯示名稱。系統開啟「減少動態效果」時直接顯示結束狀態。
- 主題：首頁 `meta.theme: 'dark'`，其他頁面米色。顏色由 `main.css` 的 `--iw-*` 變數控制，換頁時背景、導覽列、頁尾、AI 助手以 0.8 秒漸變。

## AI 助手（對話式推薦）

- 開啟方式：右下角「AI 助手」按鈕、首頁「問AI助手」、首頁「AI推薦與決策輔助」卡片，或提示泡泡「不知道怎麼選？AI助手幫你選」。
  - 提示泡泡在首頁動畫結束後、其他頁 1.5 秒後出現。
  - 助手關閉後 1.5 秒會再出現；按關閉只隱藏目前頁面，換頁後再出現。
- 對話依序問：
  1. 險種；
  2. 該險種的基本資料（依 `categories.js` 的 `conditionFields` 自動產生）；
  3. 預算；
  4. 必要保障（可略過）；
  5. 風險偏好。
- 每題有快速回覆按鈕，也可以打字。一句話講好幾項會一次記錄，例如「我30歲想找醫療險，預算8000」。
- 驗證規則與條件輸入頁相同。可輸入「取消」「重新開始」；對話中問術語會先解釋再重問。
- 完成後：
  - 在對話中顯示前 3 名方案（與推薦頁相同計分）；
  - 條件存進 `conditions` store，比較／推薦／決策頁不用重填；
  - 已填過的險種可「沿用上次條件」。
- 目前為**規則式示範**（`logic/assistantFlow.js`），不呼叫任何外部服務。之後接真正的 AI 時，只要把 `api.assistantChat()` 改成呼叫後端，回傳格式不變，畫面不需修改。後端可再呼叫大型語言模型並以工具查方案、算推薦。
- 對話內容只存在記憶體：換頁保留，關閉分頁清除。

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
| `assistantChat({ text, value, state, saved })` | `POST /api/assistant/chat` | AI 助手回覆：`{ messages: [{ text, quick, plans, links }], state, result }`；正式版可接 LLM |
| `getOrders / getOrder` | `GET /api/me/orders[/:id]` | 僅能讀取自己的訂單 |

注意：原型的付費內容只在前端遮蔽。正式版應由 API 依購買權限決定是否回傳完整理賠條件、除外條款、優缺點與試算。

## 需求對照

| # | 需求 | 實作位置 | 驗證 |
|---|---|---|---|
| 1 | 簡單步驟輸入條件，不重複填寫 | 6 種保險類別（含醫療險、壽險）皆為 `/quote` 3 步驟；`conditions` store 存 localStorage，比較／推薦／決策／報告共用 | `stores.test.js`、`views.test.js` 主流程 |
| 2 | 同畫面並排比較保費、保額、理賠條件、除外條款 | `CompareTable`（單一表格、左欄固定、手機水平捲動） | `views.test.js`；375／768／1280px 截圖檢查 |
| 3 | 依預算、保額、公司、保障項目篩選，自訂排序 | `CompareFilters`、`filterSort.js`、「只顯示差異」 | `logic.test.js`、`views.test.js` |
| 4 | 術語點擊看白話解釋與案例 | `TermLink`／`TermModal`、`/glossary`（12 個術語） | `views.test.js`（點擊不離開頁面、搜尋） |
| 5 | 依預算、生活型態、風險推薦並說明原因 | `recommend.js` 計分，原因與分數同源；`/recommend`；AI 助手對話推薦（`assistantFlow.js`，結果與推薦頁一致） | `logic.test.js`、`api.test.js`、`views.test.js` |
| 6 | 付費前免費體驗，清楚知道解鎖內容與費用 | `FreeVsPaid` 對照表、範例報告預覽、NT$99「無其他費用」、`LockedList` | `views.test.js`（鎖定→付款→解鎖、不重複收費） |
| 7 | 看得到保費資料來源 | `SourceInfo`（來源、類型、日期、估算說明）、`/data-sources`、模擬資料橫幅 | `views.test.js` |
| 8 | 手機／平板／電腦操作；儲存比較、收藏、查閱已購報告 | 響應式版面（首頁動畫在手機／觸控改為格線並直接顯示名稱）；`/member` 三分頁；`/reports/:id` 可列印 | `stores.test.js`、`views.test.js`；截圖檢查 |
| 9 | 差異摘要、優缺點、事故情境理賠試算 | `/decision`：`DiffSummary`、`ProsCons`、`ClaimSimulator` | `logic.test.js`、`views.test.js` |

主流程（條件輸入 → 比較篩選排序 → 術語 → 推薦 → 決策 → 登入 → 付款失敗／成功 → 解鎖 → 報告 → 會員中心）由 `tests/views.test.js` 在 jsdom 中自動走過。版面則以 headless Chrome 在 375／768／1280px 截圖檢查。
