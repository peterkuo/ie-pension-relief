# ie-pension-relief 接手紀錄

## 專案定位與地區標記
- **產品名稱**：IE Pension Tax Relief（中文：愛爾蘭退休金減稅上限）
- **Slug / Repo**：`ie-pension-relief` / `peterkuo/ie-pension-relief`（**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`IE`**（`index.html` 標註 `data-region="IE"`）。
- **語系政策（R127）**：Beta 期產品內文 UI 為單語 `[en]`，已省略 `#language` 維持手機 `390×844` 頂列單行 `44px`（`≤ 56px`）；`tools/directory-names.json` 已填齊全 18 語系簡短在地名稱並標明愛爾蘭地區（轉正式版摘 `Beta` 前須補齊 18 語系 UI 與 Persona QA）。
- **目前版本**：`v002 · Beta`（`version.js` 為 `v002`，頁首低調純文字顯示 `v002 · Beta by TaiOne`；已將 `v001` 歸檔至 `history/v001.html`）。

## A 軌 `calculator-kit` 同位取代紀錄（2027-01-01，v002）
- **換代架構**：保留既有高分精品 UI 與 `ie-pension-relief.state.v1` 儲存鍵，將核心精算引擎改為單引擎 `calculator-kit`（`tools/calculator-kit/descriptor.json` → 編譯 `calc-kit.js` / `calc-descriptor.js` / `calculator-kit.lock.json` / `tools/calculator-kit/runtime/*.mjs` / `tools/batch-profile.json` / `tools/batch-probes.mjs`），`calc.js` 退居薄包裝相容層（零重複法定公式；新增 `evaluateStrict()` 供嚴格拒算）。
- **Parity Matrix（零功能閹割）**：
  - `preserved`：6 段年齡級距上限（15%–40%）、€115,000 薪資天花板、PAYE `40% / 20% / SRCOP Split`（€44k/€53k/自訂）、YTD 扣除、雇主提撥隔離、月度攤算、6 列級距對照表、Copy summary、Print / A4、Reset + Undo、Help `?`（含 `#share` 與 `#moreApps`）、`LAW_META` 與 `Date.UTC()` `reviewDue` 黃色警示條（維持開放試算）、`ie-pension-relief.state.v1` 儲存鍵。
  - `improved`：保留並整合未提交之 `v002` 本機候選增量 `IE-PENSION-RELIEF-P3-001`（`[data-preset][aria-pressed="true"]::before { content: "✓ "; }`），並於 `descriptor.json` / `oracles/index.json` 新增 11 筆獨立 Oracle（涵蓋 `LAW-SPEC.md` 5 筆 Spot Checks 與邊界／捨入／YTD 超限案例）。
  - `corrected`：修復 `@media print` 漏補 `[hidden] { display: none !important; }` 之 R202 警示（防止 `#excessBanner[hidden]`、`#reviewWarning[hidden]` 在列印時外洩）。
- **三方對拍與硬防線驗收（全綠）**：
  - 三方對拍（舊 `calc.js` × 新單引擎 × 11 獨立 Oracle）：**1,501 / 1,501 matched**、`0 regressions`、`0 bothWrong`、`0 unresolved`、`9,006 invariant checks PASS`、突變測試 **5/5 killed**、雇主提撥不變量變形測試 **100/100 PASS**、儲存鍵升級/編輯/回退/重升演練 **PASS**。
  - `node --test tools/verify.mjs`：**21/21 PASS**（含既有 20 項＋新增單引擎 Oracle / 嚴格拒算 / 儲存鍵連貫 / R202 守護測試）。
  - `node tools/verify-calc-app.mjs ie-pension-relief --require-law-spec --smoke`：`ok: true`（`oracleCount: 11`、`r230Checks: 6`、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）。
  - 真實 CDP 5 視窗截圖（桌機 `1280×800`、手機 `390×844`、橫向 `844×390`、離線 `offline.html`、`@media print` A4）：5/5 `overflow: false`，評審團 2.1 目視自評 **96 / 100（0 P0 / 0 P1）**。
- **法規年窗與 `LAW-SPEC.md` 對帳註記**：
  - `docs/LAW-SPEC.md`（`R0-VERIFIED`）為 2026 制度年度（€115,000 天花板、15%–40% 年齡上限、20%/40% PAYE，`reviewDue: 2027-01-15`）；依「架構換代與法規跨年分離」原則，`descriptor.json` / `LAW_META` 暫保留既有 `taxYear: '2025-2026'`、`effectiveFrom: '2025-01-01'`、`reviewDue: '2027-01-01'`（不因換代自動順延覆核日）。跨年正式換新年度 `LAW_META`（例如 `2026` / `2027`）須另案核實最新 Revenue 公告後更新。

## 核心功能與合規架構
- **精算引擎（`calc.js`）**：
  - 導出 `LAW_META = { region: 'IE', taxYear: '2025-2026', effectiveFrom: '2025-01-01', reviewDue: '2027-01-01', authority: 'Revenue Commissioners (Ireland)', officialUrl: 'https://www.revenue.ie/...' }`。
  - 全程以**整數歐分**運算（`taxSavedCents + netCostCents === plannedCents`、`relievablePlannedCents + excessCents === plannedCents`）。
  - 完整涵蓋 6 段年齡上限（`<30: 15%`、`30–39: 20%`、`40–49: 25%`、`50–54: 30%`、`55–59: 35%`、`60+: 40%`）、`€115,000` 薪資天花板、`40% / 20% / SRCOP 分段`（`€44,000` 單身／`€53,000` 已婚單薪／自訂）、既有 YTD 已繳扣除、雇主提撥不計入個人限額，以及 `Date.UTC()` 跨年度 `reviewDue` 黃色警示條（維持開放試算）。
- **雙端排版與列印**：
  - 桌機 `1280×800` 左右雙欄一屏收盡（`shRatio = 1.00`）；手機 `390×844` 採 2 語意分頁（`Calculator` / `Summary & A4`）＋計算頁吸頂 `#mobileLiveBar`；`@media screen` 版 R105 確保 `@media print` 任意分頁皆可直出乾淨 A4 摘要表。
- **雙導流與免責（R110 / R053 / R130）**：
  - `#moreApps` 僅置於「？」底部；`#share` 依 R053 個人敏感試算工具收進「？」頂端；結果區緊鄰處與「？」內皆齊備免責三要素（僅供本機試算／非正式稅務或法律意見／2025–2026 愛爾蘭 Revenue 來源，並註明 PRSI/USC 仍適用）。

## 硬防線與獨立「評審團 2.1」驗收結果
- **評審團 2.1 最終分數**：**95 / 100**（Round 1 為 88 分，修正 P1 `#srcopField` 原位展開於 `.paye-row` 下方、手機 `#mobileLiveBar` 吸頂與分頁隱藏、`#toast` 頂部錨定與 `Copy summary` 完整輸出後，Round 2 複驗達 **95 / 100，0 P0 / 0 P1**，7 項底線全數 PASS；並於最終收尾同步微調 3 項 P2 細節且重跑全套驗證）。
- **自動化驗證（最終編輯後實測全綠）**：
  - `node tools/icons.mjs`：PASS（產出 180/192/512 客製愛爾蘭森林綠×金階梯圖示）
  - `node tools/prepare-preview.mjs`：PASS（`v001`，同步 `offline.html`）
  - `node --test tools/verify.mjs`：20/20 PASS（涵蓋 `LAW_META`、歐分零尾差守恆、€115k 上限、SRCOP 跨稅階拆算、`Date.UTC` 跨年度測試、R127 單語與 R130 `data-region="IE"`、18 語 `directory-names.json`、SW 與離線白名單）
  - `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs . --strict`：PASS（0 error / 0 warn）
  - `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ie-pension-relief`：PASS（8/8 gates）
  - 雙端實機量測（Round 2 截圖與尺寸）：桌機 `1280×800` `shRatio=1.00`、`headerH=44px`；手機 `390×844` 計算頁 `shRatio=1.08`、摘要頁 `1.20`、`headerH=44px`、0 水平溢位。

## GitHub 儲存庫、Pages 與公開清單狀態
- **本機 Git**：已初始化 `main` 分支並完成乾淨本機提交（`v001 · Beta`）。
- **待辦（GH 單線解耦）**：**待 GH 發布員統一建倉（`peterkuo/ie-pension-relief`，Public）、推送 `main`、啟用 GitHub Pages（`main` `/` 根目錄）與投遞 `directory-queue`（標記 `data-region="IE"`、`Beta` 標籤）**。
- **Local 測試清單**：已透過 `catalog.mjs --add ie-pension-relief "IE Pension Tax Relief"` 登記。

## 18 語系一句話自然簡介草稿（R040，供公開清單收錄用）
- **en**: Estimate Ireland Revenue age-related pension tax relief limits (15%–40%, €115k cap) and PAYE savings offline.
- **zh-TW**: 依愛爾蘭 Revenue 年齡級距（15%–40%）與 €115,000 薪資上限，離線試算個人退休金減稅額度與淨成本。
- **zh-CN**: 按爱尔兰 Revenue 年龄比例（15%–40%）与 €115,000 薪资上限，离线测算个人养老金减税额度与净成本。
- **ja**: アイルランド歳入庁の年齢別上限（15%–40%、上限€115,000）で年金税額控除額と実質負担をオフライン試算。
- **ko**: 아일랜드 국세청 연령별 한도(15%–40%, 연봉 €115,000 상한) 기준 연금 세액공제와 실부담액을 오프라인 계산합니다.
- **es**: Calcula sin conexión los límites por edad de desgravación de pensiones en Irlanda (15%–40%, tope €115.000) y el ahorro en PAYE.
- **pt**: Calcule offline os limites por idade de dedução de pensão na Irlanda (15%–40%, teto de €115.000) e a economia no PAYE.
- **fr**: Estimez hors ligne les plafonds de déduction retraite par âge en Irlande (15%–40%, plafond 115 000 €) et l’économie PAYE.
- **de**: Berechnen Sie offline die irischen Altersgrenzen für Pensions-Steuerabzüge (15 %–40 %, 115.000 € Deckel) und PAYE-Ersparnis.
- **it**: Calcola offline i limiti per età di sgravio pensionistico in Irlanda (15%–40%, tetto €115.000) e il risparmio PAYE.
- **ru**: Офлайн-расчёт возрастных лимитов пенсионного вычета в Ирландии (15%–40%, потолок €115 000) и экономии по PAYE.
- **tr**: İrlanda Revenue yaş dilimlerine (%15–%40, €115.000 tavan) göre emeklilik vergi indirimi ve net maliyeti çevrimdışı hesaplayın.
- **ar**: احسب دون اتصال حدود الإعفاء الضريبي للمعاشات حسب العمر في أيرلندا (15%–40% وسقف 115,000 يورو).
- **hi**: आयरलैंड Revenue की आयु सीमा (15%–40%, €115,000 सीमा) के अनुसार पेंशन कर राहत और शुद्ध लागत ऑफ़लाइन गणना करें।
- **bn**: আয়ারল্যান্ড Revenue-এর বয়সসীমা (১৫%–৪০%, €১১৫,০০০ সীমা) অনুযায়ী পেনশন কর ছাড় ও নিট ব্যয় অফলাইনে হিসাব করুন।
- **id**: Hitung offline batas keringanan pajak pensiun berdasarkan usia di Irlandia (15%–40%, batas €115.000) dan penghematan PAYE.
- **vi**: Tính ngoại tuyến hạn mức giảm thuế lương hưu theo độ tuổi tại Ireland (15%–40%, trần €115.000) và thuế PAYE tiết kiệm.
- **th**: คำนวณเพดานลดหย่อนภาษีบำนาญตามช่วงอายุของไอร์แลนด์ (15%–40% เพดานรายได้ €115,000) และภาษีที่ประหยัดได้แบบออฟไลน์

## GitHub 發布紀錄（v002 A 軌同位取代）
- **GitHub 儲存庫**：https://github.com/peterkuo/ie-pension-relief（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ie-pension-relief/
- **發布版號**：`v002 · Beta`（已從 `origin/main` `4e1f6b8` 歸檔 `v001` 至 `history/v001.html`）
- **先前紀錄**：`v001` 於 `2026-12-27T14:44:20.382Z` 由 GH 發布員首次發布。
- **本次狀態**：已完成 `v002` `git commit & push` 並透過 `publish-app.mjs ie-pension-relief --sync --queue` 投遞至 `directory-queue`（待 `webApps` 合批收錄）。
