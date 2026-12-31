# LAW-SPEC: Ireland 2026 Personal Pension Tax Relief (`ie-pension-relief`)

## 1. Metadata & Effective Window
- **App Slug**: `ie-pension-relief`
- **Jurisdiction**: Ireland (IE — Office of the Revenue Commissioners)
- **Statute / Scheme**: Taxes Consolidation Act 1997 Part 30 — Personal Pension Income Tax Relief Age-Related Percentage Limits (15%–40%) & €115,000 Annual Earnings Cap
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Office of the Revenue Commissioners (Ireland) | Tax Relief on Pension Contributions (Age-Related Limits 15%–40% & €115,000 Earnings Cap) | https://www.revenue.ie/en/jobs-and-pensions/pension/relief/tax-relief-limits.aspx |
| S2 | Citizens Information (Ireland) | Tax Relief on Pensions (Income Tax Marginal Rate 20% / 40%; Excludes PRSI & USC) | https://www.citizensinformation.ie/en/money-and-tax/personal-finance/pensions/tax-relief-on-pensions/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `age` | integer | `18..75` | `35` | Age attained during the tax year; determines statutory percentage cap. |
| `relevantEarningsEur` | number | `>= 0` | `80000` | Net relevant earnings / gross remuneration in EUR (capped at `€115,000` for relief). |
| `personalContributionEur` | number | `>= 0` | `10000` | Employee personal pension / AVC / PRSA contribution in EUR (employer contributions excluded). |
| `marginalTaxRate` | enum | `0.20` \| `0.40` | `0.40` | Highest marginal Income Tax rate (`20%` standard or `40%` higher; PRSI/USC not relieved). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Earnings Cap**: **`€115,000`** per year.
2. **Age-Related Percentage Limits**:
   - Under 30: **`15%`** | 30–39: **`20%`** | 40–49: **`25%`** | 50–54: **`30%`** | 55–59: **`35%`** | 60+: **`40%`**.
3. **Income Tax Relief Only**: Relieved at marginal Income Tax rate (`20%` or `40%`); no relief on PRSI or USC.

### 3.3 Exact Calculation Algorithm
```text
agePct = (age < 30) ? 0.15 : (age < 40) ? 0.20 : (age < 50) ? 0.25 : (age < 55) ? 0.30 : (age < 60) ? 0.35 : 0.40
cappedEarnings = min(relevantEarningsEur, 115000)
maxRelievableEur = round2(cappedEarnings * agePct)
relievableContributionEur = min(personalContributionEur, maxRelievableEur)
taxReliefEur = round2(relievableContributionEur * marginalTaxRate)
netCostEur = round2(personalContributionEur - taxReliefEur)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Age 28, €50,000 -> 15% max €7,500; contrib €5,000 @ 40% -> relief €2,000, net €3,000)**: `age=28, relevantEarningsEur=50000, personalContributionEur=5000, marginalTaxRate=0.40, maxRelievableEur=7500, taxReliefEur=2000, netCostEur=3000` (S1, S2).
2. **Case 2 (Age 35, €80,000 -> 20% max €16,000; contrib €16,000 @ 40% -> relief €6,400, net €9,600)**: `age=35, relevantEarningsEur=80000, personalContributionEur=16000, marginalTaxRate=0.40, maxRelievableEur=16000, taxReliefEur=6400, netCostEur=9600` (S1).
3. **Case 3 (Age 45, €140,000 capped at €115,000 -> 25% max €28,750; contrib €30,000 @ 40% -> relief €11,500)**: `age=45, relevantEarningsEur=140000, personalContributionEur=30000, marginalTaxRate=0.40, maxRelievableEur=28750, relievableContributionEur=28750, taxReliefEur=11500` (S1).
4. **Case 4 (Age 52, €100,000 -> 30% max €30,000; contrib €10,000 @ 20% -> relief €2,000, net €8,000)**: `age=52, relevantEarningsEur=100000, personalContributionEur=10000, marginalTaxRate=0.20, maxRelievableEur=30000, taxReliefEur=2000, netCostEur=8000` (S2).
5. **Case 5 (Age 62, €120,000 capped at €115,000 -> 40% max €46,000; contrib €46,000 @ 40% -> relief €18,400)**: `age=62, relevantEarningsEur=120000, personalContributionEur=46000, marginalTaxRate=0.40, maxRelievableEur=46000, taxReliefEur=18400` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Ireland 2026 Revenue pension tax relief age limits (15%-40%) and €115,000 earnings cap across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (calc.js matches €115,000 cap, 15%-40% age limits, 20%/40% PAYE relief); upgraded to R0-VERIFIED. | S1, S2 |
