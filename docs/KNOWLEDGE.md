# ie-pension-relief 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `ie-pension-relief` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓愛爾蘭受薪族／自雇者（Occupational Pension / PRSA / AVC / RAC）在 1 秒內算清年齡級距上限（15%–40%）與 €115,000 薪資天花板下的個人可減稅額度、PAYE 節稅金額與真實淨支出，且全程零上傳、可列印 A4 留存。

### 🏛️ 不可動憲法原則
- **(A) 類地區限定底線**：標記 `data-region="IE"`，導出 `LAW_META` 與 `Date.UTC()` 跨年度 `reviewDue` 低調黃條提醒（過期仍保持開放試算），結果區旁與「？」雙處必備免責三要素。
- **整數歐分守恆與雇主提撥隔離**：所有金額採整數歐分計算，雇主提撥獨立呈現且絕不吃掉員工年齡上限；明示減稅僅適用 PAYE 所得稅，PRSI 與 USC 仍須繳納。
- **極簡與隱私**：Beta 單語 `[en]` 隱藏 `#language` 守住手機頂列 ≤ 56px；`#share` 依 R053 收進「？」頂端，`#moreApps` 僅放「？」底部。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`（批示出廠原則）：「真人比評審團更貴。減少真人的介入」——出廠前須在 AI 內部完成硬防線全綠與獨立唯讀評審團 2.1 雙端截圖閉環（≥ 90 分且零 P0/P1）。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜**單語 `[en]` 豁免與轉正待辦**｜Beta 期依 R127 採單語 `en` 並移除 `#language` 節省維持成本與頂列空間；摘除 `Beta` 轉正式版時須補齊 18 語系 `locales.js` 與 5 角色 Persona QA。
- `2026-12-27`｜**PAYE 稅階拆算（SRCOP Split）**｜許多中產接近 €44,000 單身門檻時，大額提撥會跨過 40% 帶進 20% 帶，因此保留 `40% / 20%` 一鍵模式外，另提供依個人/已婚單薪 SRCOP 自動分段減免計算。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-27`｜`#srcopField` 原位展開｜選擇 `SRCOP Split` 時若將門檻輸入框藏在預設收合的 `#advancedBox` 內，會導致使用者找不到 €44k/€53k 設定（評審團 2.1 Round 1 判 P1）；改置於 `.paye-row` 正下方僅在 `split` 模式顯示，並於下方即刻列出 40%/20% 分段額度。
- `2026-12-27`｜手機計算頁吸頂 `#mobileLiveBar`｜手機填表時往下滑也能即時看見 Max Cap / Tax Saved / Net Cost，切入 `Summary & A4` 分頁時自動隱藏避免與 Hero 卡片重複占位。

### 踩坑與解法（防重踩）
- `2027-01-01`｜A 軌 `calculator-kit` 換代 × `normalizeConfig` 雙軌邊界｜`calculator-kit` 引擎層嚴格拒算（`""`/`-1`/`1.234`/超上限回 `actionsAllowed: false`），而舊 UI 層期待寬容正規化與 €0 顯示。透過 `calc.js` 保留 `evaluatePension()` 轉接 `normalizeConfig` → `engine.evaluate()`，並新增 `evaluateStrict()` 供 R230/Oracle 驗證，做到單引擎零重複公式且零 UI 退步；同時 `descriptor.json` 的 DAG 節點皆為拓樸全求值（非 lazy），比率節點須先用 `logic.if(hasDenom, denom, 1)` 防範 `division-by-zero`。
- `2027-01-01`｜R202 列印 `[hidden]` 外洩防線｜`@media screen { [hidden] { display: none !important; } }` 無法保護列印；須於 `@media print` 內補上 `[hidden] { display: none !important; }`（置於 `#panelSummary` 顯示規則前），同時避免 `#panelSummary` 掛 `hidden` 屬性。
- `2026-12-27`｜R105 與 `@media print` 衝突｜將 `[hidden] { display: none !important; }` 包入 `@media screen`（R161），使手機任一分頁按列印都能直出完整 `#panelSummary` A4 表單。
- `2026-12-27`｜`file://` 離線複製失敗｜`navigator.clipboard.writeText()` 在雙擊本機 `offline.html` 時常因權限被拒，`copyText()` 必備 hidden `<textarea>` + `document.execCommand('copy')` 回退以過 `stability-lint` R151/R189。

### 🚫 故意不做／已否決方案（Anti-Patterns）
- 不要求使用者輸入 PPSN、姓名或 IBAN（純匿名快算零個資外洩風險）。
- 不把 PRSI/USC 混算為退休金減稅額（愛爾蘭稅制不對員工提撥退還 PRSI 與 USC）。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
