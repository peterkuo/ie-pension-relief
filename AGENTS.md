# ie-pension-relief 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 本專案分類與特有規則（(A) 類硬法規地區限定）

- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼 **`IE`**（Ireland），`index.html` 標註 `data-region="IE"`。
- **語系政策（R127）**：Beta 期採單語 `[en]`（免顯示 `#language` 語言選單，維持手機 `390×844` 頂列單行 `≤ 56px`）；摘除 `Beta` 轉正式版前須依 `languages.md` 補齊全 18 語系 UI 與 `tools/directory-names.json`。
- **法規常數與跨年度檢查（R130）**：`calc.js` 導出標準 `LAW_META`（`region: 'IE'`、`taxYear: '2025-2026'`、`effectiveFrom: '2025-01-01'`、`reviewDue: '2027-01-01'`、`authority`、`officialUrl`）。若系統日期跨過 `reviewDue`，主畫面顯示低調黃色警示條提醒核對最新 Revenue 公告，但保持開放試算。
- **精算與無誤導原則（R132）**：所有金額以**整數歐分**運算確保零尾差守恆（`taxSavedCents + netCostCents === plannedCents`、`relievablePlannedCents + excessCents === plannedCents`）；日期檢查使用 `Date.UTC()`；雇主提撥不計入個人年齡減免上限；結果區與「？」均明示免責三要素。
- **雙導流與無印品味**：`#moreApps` 僅置於「？」底部；本工具屬個人敏感薪資／退休金試算，依 R053 將 `#share` 收進「？」頂端；R105 採 `@media screen { [hidden] { display: none !important; } }` 以確保 `@media print` A4 直印正常。
- **新 App 首發 GH 單線解耦（R181）**：本專案僅完成本機 `git commit` 與 Local `catalog.mjs` 登記，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。
