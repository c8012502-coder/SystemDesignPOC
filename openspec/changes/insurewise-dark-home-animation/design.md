# Design

## Context

- 前端原型（變更 `insurewise-frontend-prototype`）已完成：Vue 3 + Vite + Tailwind v4 + Pinia，全站米色系；首頁 `HomeView.vue` 有 5 個區塊（Hero、產險類別導覽、如何運作、精選方案、免費體驗 CTA）。
- 參考設計 `改動程式碼參考.txt` 是單一 HTML（Tailwind CDN＋petite-vue＋原生 JS 計時器），設計規範在 `改動需求.txt`。它的導覽列、頁尾、AI 助手是另一套舊版元件，連結指向設計稿網址。
- 類別資料集中在 `services/mock/categories.js`，路由以 `CATEGORY_IDS` 白名單檢查，保費估算依類別在 `logic/premium.js` 各有一個係數函式；其他邏輯（篩選、推薦、差異、理賠試算）與類別無關。
- 已與使用者確認：首頁整頁深色、換頁時配色漸層過渡；動畫區取代原 Hero 與類別導覽；卡片照設計稿 5 種並把醫療險、壽險正式納入；動畫文字用「INSUREWISE」。

## Goals / Non-Goals

**Goals:**
- 以 Vue 元件重現參考設計的動畫時序與視覺，但整合進現有的導覽列、路由與資料。
- 醫療險、壽險走完整流程（條件 → 比較 → 推薦 → 決策 → 購買報告 → 會員報告），不需修改各頁面的程式。
- 主題切換集中管理，其他頁面不需各自處理深色。

**Non-Goals:**
- 不把其他頁面改成深色（只有首頁深色）。
- 不採用參考設計的導覽列文字與連結（專業保障服務、關於我們、立即諮詢）與頁尾連結。
- 不新增動畫函式庫（GSAP、Motion 等）。
- 醫療險、壽險的保費與條款仍為虛構模擬資料，不追求精算正確。

## Decisions

### D1. 主題以路由 meta 決定，配色以 CSS 變數＋transition 漸變
- 路由加 `meta.theme: 'dark'`（只有首頁），其他預設 `light`。`router.beforeEach` 在導航開始時把 `data-theme` 設到 `<html>`，讓顏色漸變與舊頁面淡出同時進行。
- `main.css` 定義 `--iw-bg / --iw-fg / --iw-muted / --iw-line / --iw-surface` 兩組值（`:root` 米色、`[data-theme=dark]` 深色）；`html, body` 與 AppNav、AppFooter、AiAssistant 使用這些變數，並設定 `transition: background-color .8s, color .8s, border-color .8s`。
- `prefers-reduced-motion: reduce` 時 transition 設為 0。
- 其他頁面內寫死的米色（`bg-[#fdfaf7]` 卡片等）不需改，因為它們只出現在米色頁面。
- 替代方案：全螢幕漸層遮罩轉場（wipe）——效果較強但會擋住內容、與現有頁面淡入淡出疊加不自然，不採用；各頁面自行判斷深色——分散且容易漏。

### D2. 動畫區為獨立元件 `components/home/CategoryShowcase.vue`，以階段狀態驅動
- 狀態 `phase`：`stack`（0.2–4.0s，卡片每 0.55s 一張逐層往上堆疊，後進場者在上層；INSUREWISE 白色筆劃 0.4–2.8s 由左至右書寫、3.2s 填滿）→ `scatter`（4.3s，品牌移動淡出、卡片散開、連線出現、標語逐字）→ `gray`（5.8s，卡片轉灰階）→ `done`（6.6s，可互動）。（2026-12-05 依使用者要求放慢堆疊、改白色由左至右書寫；原為 2.5／4.0／4.8s、紅色同時描邊。）以 `setTimeout` 排程，`onUnmounted` 清除。每次進入首頁都重播。
- 樣式從參考設計搬進 `main.css` 的 `@layer components`，類別名稱加 `sc-` 前綴避免與現有 `.grayscale-reveal` 等衝突；關鍵 CSS（stack-in、draw-text、move-brand、scatter 位置、neural-line、char-reveal）沿用參考數值。
- 由左至右書寫：每個字母的描邊（stroke-dashoffset）與一個由左往右移動、右緣漸層的遮罩同時進行，只露出「筆」已經走過的部分。
- 「動畫結束後才顯示」：懸停效果的選擇器都掛在容器的 `.is-done` 下（例如 `.is-done .sc-card:hover .sc-label`），未完成前懸停不會顯示內容；`pointer-events` 在 `done` 前關閉卡片點擊。
- 逐字標語改用 template 把字串拆成 `<span>` 並以 `transition-delay` 錯開，不用參考設計的 `innerHTML` 重建。
- 品牌文字：移到左上角後淡出（導覽列已有品牌名稱，避免重複）。
- 卡片用 `<RouterLink>`（可鍵盤聚焦），`:focus-visible` 與 `:hover` 共用樣式。
- 替代方案：直接把參考 HTML 放進 `v-html`——無法使用 RouterLink、不易測試、計時器無法清除，不採用。

### D3. 響應式與減少動態
- `lg`（≥1024px）且 `(hover: hover)`：完整散開版面（卡片絕對定位、vw/vh 位移）。
- 其他情況：堆疊與筆劃動畫照播（卡片縮小 50–60%），`scatter` 後卡片改為標語下方的 2 欄格線，險種名稱直接顯示。以 `useMediaQuery` 小工具（`window.matchMedia`）判斷，測試中以 stub 控制。
- `prefers-reduced-motion`：元件初始即為 `done`，不排程計時器。

### D4. 展示卡片與類別資料
- 展示卡片照設計稿 5 張，順序：旅平險、汽車險、機車險、醫療險、壽險（英文標籤 TRAVEL / AUTO / MOTO / HEALTH / LIFE）。住宅火險不在動畫中，但仍在保險選擇頁與導覽中可用。
- 卡片名稱、說明、圖片取自 `categories.js`（新增 `showcase: { order, tag, image }` 欄位），醫療險、壽險圖片沿用參考設計的 Unsplash 圖。
- 新類別資料：

| 類別 | id | 基本資料欄位 | 保障項目（coverages） | 預算單位／預設 |
|---|---|---|---|---|
| 醫療險 | `health` | 年齡（0–75）、職業類別（select 第 1–6 類） | 住院病房費、住院醫療雜費、手術費、門診手術、住院日額、重大傷病 | 年繳／3,000–15,000 |
| 壽險 | `life` | 年齡（20–70）、是否吸菸（select）、保障年期（select 10／20／30 年） | 身故保險金、完全失能、意外身故附約、豁免保費 | 年繳／3,000–20,000 |

- 新增 3 家虛構壽險公司（名稱以「人壽」結尾），各類別 6 個方案；新增術語至少 5 個（實支實付、職業類別、定期壽險、豁免保費、等待期）；每類別 3 個事故情境（醫療：住院開刀〔免費〕、骨折門診手術、重大疾病住院；壽險：身故〔免費，損失欄位語意為「家庭所需保障金額」〕、完全失能、意外身故）。
- `logic/premium.js` 新增 `healthFactor`（年齡級距、職業類別加成）與 `lifeFactor`（年齡、吸菸 ×1.4、年期）；理賠試算公式不變（壽險沒有自負額，自付＝保障缺口）。
- 比較頁的公司篩選只列出在該類別有方案的公司（若目前列出全部公司則一併修正），避免產險公司出現在壽險篩選中。
- 替代方案：醫療／壽險只放首頁圖片、點擊導到「即將推出」——使用者已明確選擇正式納入。

### D5. 文案
- 網站層級的「產險比價」改為「保險比價」（`index.html` title、頁尾、保險選擇頁、AI 助手）；公司名稱保留「產險」「人壽」。
- 首頁標語沿用參考設計「尊榮 保險 智慧比價」與說明文字；左側按鈕文字改為「開始比價」，導向 `/select`。（後續變更 `insurewise-ai-assistant-chat` 改為「問AI助手」並加「或自行比較」連結。）

### D6. 保留區塊改深色
- 「如何運作」「精選方案」「免費體驗 CTA」保留內容與連結，配色改為深色：卡片改用 `.glass-card` 樣式、主要按鈕改紅色、區塊分隔改為淡白線。

### D7. 實作時的調整（2026-12-05）
- **進場與散開改用 transition**：參考稿以 `animation: stack-in ... forwards` 進場，動畫的最終狀態會蓋過 `.scatter-trigger` 設定的 `transform`，散開實際上不會發生。改為初始狀態 → `is-stacked` → `is-scatter` 三段 transition。
- **散開位置重新調整**：參考稿的 38–46vw／-28–42vh、縮放 0.75–0.85 會讓卡片超出畫面右側與下方並大量重疊。改為右半部兩欄交錯（18／33vw、-23～24vh、縮放 0.55），動畫區從導覽列下方（80px）開始；滑鼠停留的卡片放大到 0.78 並轉正，讓險種名稱與說明可讀。已在 1280×720、1440×900、1920×1080 截圖確認卡片完整留在畫面內。
- **手機／觸控卡片維持彩色**：沒有懸停可以還原顏色，所以精簡版面不套用灰階，險種名稱直接顯示。
- **壽險圖片**：參考稿壽險卡片用的房屋照片與住宅火險相同，改用家庭照片。
- **頁尾版面修正**：既有頁尾在手機上使用 12 欄＋48px 間距，最小寬度 528px 造成所有頁面在 375px 寬時可水平捲動；改為手機單欄、`lg` 以上 12 欄。
- **保障項目可為文字值**：豁免保費沒有保險金額，以 `text`（「失能後免繳」）顯示；新增 `coverageText()` 供比較表、推薦卡片與差異摘要使用。

## Risks / Trade-offs

- [5 張大圖＋backdrop-filter 在低階手機上卡頓] → 圖片用 `w=800`、手機縮小卡片、只對 transform/opacity 做動畫並加 `will-change`。
- [SVG 筆劃動畫依賴字型載入，Playfair Display 未載入時描邊長度不同] → 在 `index.html` 預先載入字型；未載入時仍會顯示（只是筆劃節奏略不同）。
- [vw/vh 散開位置在超寬或很矮的螢幕可能超出畫面] → 散開區容器 `overflow: hidden`，在 1280×720、1440×900、1920×1080 截圖檢查；必要時以 `min()` 限制位移。
- [連線端點為固定 viewBox 座標，與卡片實際位置可能有偏差] → 以截圖校正；連線只作裝飾，不影響功能。
- [深色首頁中保留區塊的既有元件（如 TermLink、FavoriteButton）在深色上對比不足] → 在 `[data-theme=dark]` 下覆寫相關顏色並截圖檢查。
- [既有能力的基準規格尚未封存] → 先封存 `insurewise-frontend-prototype`，再封存本變更。

## Migration Plan

- 只有前端與模擬資料變更；使用者 localStorage 中既有的條件、收藏、訂單格式不變，新類別只是新增鍵值。
- 回復方式：還原本變更的 git commit 即可。
