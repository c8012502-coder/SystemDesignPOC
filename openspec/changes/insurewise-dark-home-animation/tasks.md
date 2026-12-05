# Tasks

## 1. 主題系統與全站外框（site-shell）

- [x] 1.1 在 `index.html` 加入 Playfair Display Italic 字型、title 改為「NTNU INSUREWISE | 保險比價」；在 `main.css` 定義米色／深色兩組 `--iw-*` 變數、`html, body` 顏色 0.8s transition 與 `prefers-reduced-motion` 關閉 transition；驗證 `npm run build` 成功
- [x] 1.2 路由首頁加 `meta.theme: 'dark'`，`router.beforeEach` 設定 `<html data-theme>`；在 `views.test.js` 驗證進首頁為 `dark`、進 `/select` 為 `light`
- [x] 1.3 AppNav、AppFooter、AiAssistant 改用主題變數並加深色樣式（紅色強調目前頁面與「開始比價」、頁尾保留不販售保單聲明）；以 headless Chrome 截圖驗證首頁與 `/select` 的導覽列與頁尾文字清楚可讀，並錄 3 張以上連續截圖確認首頁 → `/select` 背景為漸變

## 2. 醫療險、壽險資料與邏輯（insurance-search）

- [x] 2.1 `categories.js` 新增 `health`、`life`（條件欄位、保障項目、預算、圖片）與 5 張展示卡片的 `showcase` 欄位；`companies.js` 新增 3 家虛構壽險公司；`router.js` 的 `CATEGORY_IDS` 加入兩類別；驗證 `mockData.test.js` 更新後通過（6 類別、每類別 ≥6 方案、欄位齊全）
- [x] 2.2 `plans.js` 為醫療險、壽險各新增 6 個方案（coverages、claimTerms、exclusions、pros、cons、lifestyleTags、source）；`terms.js` 新增 ≥5 個術語；`scenarios.js` 每類別新增 3 個情境（第 1 個免費）；驗證 `mockData.test.js` 通過且所有 `{{term:id}}` 都對應到存在的術語
- [x] 2.3 `logic/premium.js` 新增 `healthFactor`、`lifeFactor`；`logic/assistant.js` 加入醫療／壽險關鍵字；以 `logic.test.js`、`api.test.js` 驗證保費隨年齡／職業類別／吸菸變化、「推薦壽險」導向壽險、壽險身故試算的理賠不超過保額
- [x] 2.4 確認比較頁公司篩選只列出該類別有方案的公司（必要時修正）；網站層級「產險」文案改為「保險」（頁尾、保險選擇頁、AI 助手）；保險選擇頁顯示 6 張卡片；在 `views.test.js` 走一次醫療險流程（條件 → 比較 → 推薦 → 決策）並驗證壽險公司篩選不含產險公司

## 3. 首頁動畫展示（home-showcase）

- [x] 3.1 在 `main.css` 加入 `sc-` 前綴的動畫樣式（glass-card、stack-in、draw-text、move-brand、scatter 位置、neural-line、char-reveal、灰階與 `.is-done` 下的懸停顯示）與 `useMediaQuery` 小工具；驗證 `npm run build` 成功
- [x] 3.2 實作 `components/home/CategoryShowcase.vue`：階段狀態（stack → scatter → gray → done）與計時器清除、5 張 RouterLink 卡片、SVG 連線、品牌筆劃與移動淡出、逐字標語、說明與「開始比價」淡入、減少動態時直接 `done`；在 `views.test.js` 以 fake timers 驗證 done 前容器無 `is-done`、done 後有，點擊壽險卡片進入 `/quote/life`，減少動態時初始即 done
- [x] 3.3 實作手機／觸控版面（卡片縮小、done 後排成標語下方 2 欄並直接顯示名稱）；以 headless Chrome 在 375px、768px 截圖驗證無水平捲動且名稱可見
- [x] 3.4 改寫 `HomeView.vue`：刪除原 Hero 與「產險類別導覽」，放入 CategoryShowcase；保留「不用反覆填資料、切換頁面」以下三區塊並改深色（glass-card、紅色按鈕）；驗證 `views.test.js` 首頁測試更新後通過，且三個保留區塊的標題與連結仍存在
- [x] 3.5 以 headless Chrome 在 1280×720、1440×900、1920×1080 截取動畫各階段（約 0.5s、2s、3.5s、5s）與懸停狀態，對照參考設計確認卡片未超出畫面、連線大致對準卡片、懸停時才顯示險種內容

## 4. 文件與整合驗證

- [x] 4.1 更新 `frontend/README.md`（6 個類別代碼、首頁動畫說明、主題切換、需求對照中的類別描述）；驗證內容與程式一致
- [x] 4.2 執行 `npm run test` 與 `npm run build` 皆成功；手動走一次「首頁動畫 → 懸停 → 點醫療險 → 條件 → 比較 → 推薦 → 決策 → 購買報告 → 會員中心」，確認首頁與其他頁之間配色為漸變

## Workflow follow-up

- 使用者確認後，先封存 `insurewise-frontend-prototype`，再封存本變更（本變更的 MODIFIED／ADDED 需要基準規格）。
- 重新產生網站功能導覽 PDF 以反映新首頁與新類別（如使用者需要）。
