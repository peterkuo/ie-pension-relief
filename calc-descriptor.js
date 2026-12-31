'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ie-pension-relief",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IE",
    "jurisdiction": "IE",
    "taxYear": "2025-2026",
    "effectiveFrom": "2025-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Revenue Commissioners (Ireland)",
    "officialUrl": "https://www.revenue.ie/en/jobs-and-pensions/pension-relief/tax-relief-for-pension-contributions.aspx",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Dublin",
    "sources": [
      "Taxes Consolidation Act 1997 Part 30 — Personal Pension Income Tax Relief Age-Related Percentage Limits (15%-40%) & EUR 115,000 Annual Earnings Cap",
      "Office of the Revenue Commissioners (Ireland): https://www.revenue.ie/en/jobs-and-pensions/pension/relief/tax-relief-limits.aspx",
      "Citizens Information (Ireland): https://www.citizensinformation.ie/en/money-and-tax/personal-finance/pensions/tax-relief-on-pensions/"
    ],
    "exclusions": [
      "Employee pension relief reduces PAYE income tax only; PRSI and USC still apply",
      "Employer contributions are excluded from personal age-related tax relief caps"
    ],
    "assumptions": [
      "All monetary values computed in exact integer euro cents with HALF_UP rounding"
    ]
  },
  "ruleSets": [
    {
      "id": "ie-pension-2025-2026",
      "from": "2025-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ie2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "salaryEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "75000",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "ageBracket",
      "type": "enum",
      "options": [
        "u30",
        "30-39",
        "40-49",
        "50-54",
        "55-59",
        "60p"
      ],
      "default": "30-39",
      "privacy": "public",
      "required": true
    },
    {
      "id": "payeMode",
      "type": "enum",
      "options": [
        "40",
        "20",
        "split"
      ],
      "default": "40",
      "privacy": "public",
      "required": true
    },
    {
      "id": "srcopEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "44000",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "contribEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "10000",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "ytdPaidEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "employerEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "ie2026": {
      "earningsCapCents": "11500000",
      "maxMoneyCents": "100000000",
      "higherRatePct": "40",
      "standardRatePct": "20",
      "rateU30Pct": "15",
      "rate3039Pct": "20",
      "rate4049Pct": "25",
      "rate5054Pct": "30",
      "rate5559Pct": "35",
      "rate60pPct": "40",
      "ageRates": {
        "u30": {
          "ratePct": "15"
        },
        "30-39": {
          "ratePct": "20"
        },
        "40-49": {
          "ratePct": "25"
        },
        "50-54": {
          "ratePct": "30"
        },
        "55-59": {
          "ratePct": "35"
        },
        "60p": {
          "ratePct": "40"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "salaryCents",
      "op": "round.clamp",
      "args": [
        "$in.salaryEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMoneyCents",
      "errorField": "salaryEur"
    },
    {
      "id": "srcopCents",
      "op": "round.clamp",
      "args": [
        "$in.srcopEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMoneyCents",
      "errorField": "srcopEur"
    },
    {
      "id": "plannedCents",
      "op": "round.clamp",
      "args": [
        "$in.contribEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMoneyCents",
      "errorField": "contribEur"
    },
    {
      "id": "ytdPaidCents",
      "op": "round.clamp",
      "args": [
        "$in.ytdPaidEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMoneyCents",
      "errorField": "ytdPaidEur"
    },
    {
      "id": "employerCents",
      "op": "round.clamp",
      "args": [
        "$in.employerEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMoneyCents",
      "errorField": "employerEur"
    },
    {
      "id": "ageRatePct",
      "op": "lookup.exact",
      "args": [
        "$p.ageRates",
        "$in.ageBracket"
      ],
      "field": "ratePct"
    },
    {
      "id": "cappedEarningsCents",
      "op": "math.min",
      "args": [
        "$n.salaryCents",
        "$p.earningsCapCents"
      ]
    },
    {
      "id": "isEarningsCapped",
      "op": "logic.gt",
      "args": [
        "$n.salaryCents",
        "$p.earningsCapCents"
      ]
    },
    {
      "id": "maxReliefCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.cappedEarningsCents",
        "$n.ageRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawRemainingCap",
      "op": "math.sub",
      "args": [
        "$n.maxReliefCents",
        "$n.ytdPaidCents"
      ]
    },
    {
      "id": "remainingCapBeforePlannedCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawRemainingCap"
      ]
    },
    {
      "id": "totalPersonalCents",
      "op": "math.add",
      "args": [
        "$n.ytdPaidCents",
        "$n.plannedCents"
      ]
    },
    {
      "id": "relievablePlannedCents",
      "op": "math.min",
      "args": [
        "$n.plannedCents",
        "$n.remainingCapBeforePlannedCents"
      ]
    },
    {
      "id": "excessCents",
      "op": "math.sub",
      "args": [
        "$n.plannedCents",
        "$n.relievablePlannedCents"
      ]
    },
    {
      "id": "rawHeadroomAfter",
      "op": "math.sub",
      "args": [
        "$n.maxReliefCents",
        "$n.totalPersonalCents"
      ]
    },
    {
      "id": "headroomAfterPlannedCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawHeadroomAfter"
      ]
    },
    {
      "id": "isOverCap",
      "op": "logic.gt",
      "args": [
        "$n.totalPersonalCents",
        "$n.maxReliefCents"
      ]
    },
    {
      "id": "isPaye40",
      "op": "logic.eq",
      "args": [
        "$in.payeMode",
        {
          "literal": "40"
        }
      ]
    },
    {
      "id": "isPaye20",
      "op": "logic.eq",
      "args": [
        "$in.payeMode",
        {
          "literal": "20"
        }
      ]
    },
    {
      "id": "salaryMinusSrcop",
      "op": "math.sub",
      "args": [
        "$n.salaryCents",
        "$n.srcopCents"
      ]
    },
    {
      "id": "rawHigherBand",
      "op": "math.sub",
      "args": [
        "$n.salaryMinusSrcop",
        "$n.ytdPaidCents"
      ]
    },
    {
      "id": "remainingHigherBandCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawHigherBand"
      ]
    },
    {
      "id": "splitBand40Cents",
      "op": "math.min",
      "args": [
        "$n.relievablePlannedCents",
        "$n.remainingHigherBandCents"
      ]
    },
    {
      "id": "splitBand20Cents",
      "op": "math.sub",
      "args": [
        "$n.relievablePlannedCents",
        "$n.splitBand40Cents"
      ]
    },
    {
      "id": "tax40OnlyCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.relievablePlannedCents",
        "$p.higherRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tax20OnlyCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.relievablePlannedCents",
        "$p.standardRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "splitTax40Cents",
      "op": "math.mulDivRound",
      "args": [
        "$n.splitBand40Cents",
        "$p.higherRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "splitTax20Cents",
      "op": "math.mulDivRound",
      "args": [
        "$n.splitBand20Cents",
        "$p.standardRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "splitTaxTotalCents",
      "op": "math.add",
      "args": [
        "$n.splitTax40Cents",
        "$n.splitTax20Cents"
      ]
    },
    {
      "id": "band40Not40",
      "op": "logic.if",
      "args": [
        "$n.isPaye20",
        {
          "int": "0"
        },
        "$n.splitBand40Cents"
      ]
    },
    {
      "id": "band40RelievedCents",
      "op": "logic.if",
      "args": [
        "$n.isPaye40",
        "$n.relievablePlannedCents",
        "$n.band40Not40"
      ]
    },
    {
      "id": "band20Not40",
      "op": "logic.if",
      "args": [
        "$n.isPaye20",
        "$n.relievablePlannedCents",
        "$n.splitBand20Cents"
      ]
    },
    {
      "id": "band20RelievedCents",
      "op": "logic.if",
      "args": [
        "$n.isPaye40",
        {
          "int": "0"
        },
        "$n.band20Not40"
      ]
    },
    {
      "id": "taxSavedNot40",
      "op": "logic.if",
      "args": [
        "$n.isPaye20",
        "$n.tax20OnlyCents",
        "$n.splitTaxTotalCents"
      ]
    },
    {
      "id": "taxSavedCents",
      "op": "logic.if",
      "args": [
        "$n.isPaye40",
        "$n.tax40OnlyCents",
        "$n.taxSavedNot40"
      ]
    },
    {
      "id": "netCostCents",
      "op": "math.sub",
      "args": [
        "$n.plannedCents",
        "$n.taxSavedCents"
      ]
    },
    {
      "id": "monthlyGrossCents",
      "op": "math.divRound",
      "args": [
        "$n.plannedCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyTaxSavedCents",
      "op": "math.divRound",
      "args": [
        "$n.taxSavedCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyNetCostCents",
      "op": "math.sub",
      "args": [
        "$n.monthlyGrossCents",
        "$n.monthlyTaxSavedCents"
      ]
    },
    {
      "id": "totalIntoPensionCents",
      "op": "math.add",
      "args": [
        "$n.totalPersonalCents",
        "$n.employerCents"
      ]
    },
    {
      "id": "hasPlanned",
      "op": "logic.gt",
      "args": [
        "$n.plannedCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safePlannedDenom",
      "op": "logic.if",
      "args": [
        "$n.hasPlanned",
        "$n.plannedCents",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawEffectiveReliefBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxSavedCents",
        {
          "int": "10000"
        },
        "$n.safePlannedDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveReliefBps",
      "op": "logic.if",
      "args": [
        "$n.hasPlanned",
        "$n.rawEffectiveReliefBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasSalary",
      "op": "logic.gt",
      "args": [
        "$n.salaryCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeSalaryDenom",
      "op": "logic.if",
      "args": [
        "$n.hasSalary",
        "$n.salaryCents",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawPlannedPctSalaryBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.plannedCents",
        {
          "int": "10000"
        },
        "$n.safeSalaryDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "plannedPctOfSalaryBps",
      "op": "logic.if",
      "args": [
        "$n.hasSalary",
        "$n.rawPlannedPctSalaryBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasMaxRelief",
      "op": "logic.gt",
      "args": [
        "$n.maxReliefCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeMaxReliefDenom",
      "op": "logic.if",
      "args": [
        "$n.hasMaxRelief",
        "$n.maxReliefCents",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawCapUtilBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalPersonalCents",
        {
          "int": "10000"
        },
        "$n.safeMaxReliefDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "cappedUtilBps",
      "op": "math.min",
      "args": [
        {
          "int": "10000"
        },
        "$n.rawCapUtilBps"
      ]
    },
    {
      "id": "hasPersonal",
      "op": "logic.gt",
      "args": [
        "$n.totalPersonalCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "zeroCapUtilBps",
      "op": "logic.if",
      "args": [
        "$n.hasPersonal",
        {
          "int": "10000"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "capUtilizationBps",
      "op": "logic.if",
      "args": [
        "$n.hasMaxRelief",
        "$n.cappedUtilBps",
        "$n.zeroCapUtilBps"
      ]
    },
    {
      "id": "limitU30Cents",
      "op": "math.mulDivRound",
      "args": [
        "$n.cappedEarningsCents",
        "$p.rateU30Pct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "limit3039Cents",
      "op": "math.mulDivRound",
      "args": [
        "$n.cappedEarningsCents",
        "$p.rate3039Pct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "limit4049Cents",
      "op": "math.mulDivRound",
      "args": [
        "$n.cappedEarningsCents",
        "$p.rate4049Pct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "limit5054Cents",
      "op": "math.mulDivRound",
      "args": [
        "$n.cappedEarningsCents",
        "$p.rate5054Pct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "limit5559Cents",
      "op": "math.mulDivRound",
      "args": [
        "$n.cappedEarningsCents",
        "$p.rate5559Pct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "limit60pCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.cappedEarningsCents",
        "$p.rate60pPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "maxCapU30Cents",
      "op": "math.mulDivRound",
      "args": [
        "$p.earningsCapCents",
        "$p.rateU30Pct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "maxCap3039Cents",
      "op": "math.mulDivRound",
      "args": [
        "$p.earningsCapCents",
        "$p.rate3039Pct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "maxCap4049Cents",
      "op": "math.mulDivRound",
      "args": [
        "$p.earningsCapCents",
        "$p.rate4049Pct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "maxCap5054Cents",
      "op": "math.mulDivRound",
      "args": [
        "$p.earningsCapCents",
        "$p.rate5054Pct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "maxCap5559Cents",
      "op": "math.mulDivRound",
      "args": [
        "$p.earningsCapCents",
        "$p.rate5559Pct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "maxCap60pCents",
      "op": "math.mulDivRound",
      "args": [
        "$p.earningsCapCents",
        "$p.rate60pPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    }
  ],
  "outputs": [
    {
      "id": "salaryCents",
      "ref": "$n.salaryCents",
      "type": "money"
    },
    {
      "id": "srcopCents",
      "ref": "$n.srcopCents",
      "type": "money"
    },
    {
      "id": "cappedEarningsCents",
      "ref": "$n.cappedEarningsCents",
      "type": "money"
    },
    {
      "id": "isEarningsCapped",
      "ref": "$n.isEarningsCapped",
      "type": "boolean"
    },
    {
      "id": "ageRatePct",
      "ref": "$n.ageRatePct",
      "type": "integer",
      "unit": "%"
    },
    {
      "id": "maxReliefCents",
      "ref": "$n.maxReliefCents",
      "type": "money"
    },
    {
      "id": "ytdPaidCents",
      "ref": "$n.ytdPaidCents",
      "type": "money"
    },
    {
      "id": "plannedCents",
      "ref": "$n.plannedCents",
      "type": "money"
    },
    {
      "id": "employerCents",
      "ref": "$n.employerCents",
      "type": "money"
    },
    {
      "id": "totalPersonalCents",
      "ref": "$n.totalPersonalCents",
      "type": "money"
    },
    {
      "id": "remainingCapBeforePlannedCents",
      "ref": "$n.remainingCapBeforePlannedCents",
      "type": "money"
    },
    {
      "id": "relievablePlannedCents",
      "ref": "$n.relievablePlannedCents",
      "type": "money"
    },
    {
      "id": "excessCents",
      "ref": "$n.excessCents",
      "type": "money"
    },
    {
      "id": "headroomAfterPlannedCents",
      "ref": "$n.headroomAfterPlannedCents",
      "type": "money"
    },
    {
      "id": "isOverCap",
      "ref": "$n.isOverCap",
      "type": "boolean"
    },
    {
      "id": "band40RelievedCents",
      "ref": "$n.band40RelievedCents",
      "type": "money"
    },
    {
      "id": "band20RelievedCents",
      "ref": "$n.band20RelievedCents",
      "type": "money"
    },
    {
      "id": "taxSavedCents",
      "ref": "$n.taxSavedCents",
      "type": "money"
    },
    {
      "id": "netCostCents",
      "ref": "$n.netCostCents",
      "type": "money"
    },
    {
      "id": "monthlyGrossCents",
      "ref": "$n.monthlyGrossCents",
      "type": "money"
    },
    {
      "id": "monthlyTaxSavedCents",
      "ref": "$n.monthlyTaxSavedCents",
      "type": "money"
    },
    {
      "id": "monthlyNetCostCents",
      "ref": "$n.monthlyNetCostCents",
      "type": "money"
    },
    {
      "id": "totalIntoPensionCents",
      "ref": "$n.totalIntoPensionCents",
      "type": "money"
    },
    {
      "id": "effectiveReliefBps",
      "ref": "$n.effectiveReliefBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "plannedPctOfSalaryBps",
      "ref": "$n.plannedPctOfSalaryBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "capUtilizationBps",
      "ref": "$n.capUtilizationBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "limitU30Cents",
      "ref": "$n.limitU30Cents",
      "type": "money"
    },
    {
      "id": "limit3039Cents",
      "ref": "$n.limit3039Cents",
      "type": "money"
    },
    {
      "id": "limit4049Cents",
      "ref": "$n.limit4049Cents",
      "type": "money"
    },
    {
      "id": "limit5054Cents",
      "ref": "$n.limit5054Cents",
      "type": "money"
    },
    {
      "id": "limit5559Cents",
      "ref": "$n.limit5559Cents",
      "type": "money"
    },
    {
      "id": "limit60pCents",
      "ref": "$n.limit60pCents",
      "type": "money"
    },
    {
      "id": "maxCapU30Cents",
      "ref": "$n.maxCapU30Cents",
      "type": "money"
    },
    {
      "id": "maxCap3039Cents",
      "ref": "$n.maxCap3039Cents",
      "type": "money"
    },
    {
      "id": "maxCap4049Cents",
      "ref": "$n.maxCap4049Cents",
      "type": "money"
    },
    {
      "id": "maxCap5054Cents",
      "ref": "$n.maxCap5054Cents",
      "type": "money"
    },
    {
      "id": "maxCap5559Cents",
      "ref": "$n.maxCap5559Cents",
      "type": "money"
    },
    {
      "id": "maxCap60pCents",
      "ref": "$n.maxCap60pCents",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "taxSavedCents",
          "netCostCents",
          "maxReliefCents",
          "totalIntoPensionCents"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "input",
      "result"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "IE-PENSION-LAW-SPEC-CASE1",
      "IE-PENSION-LAW-SPEC-CASE2",
      "IE-PENSION-LAW-SPEC-CASE3",
      "IE-PENSION-LAW-SPEC-CASE4",
      "IE-PENSION-LAW-SPEC-CASE5",
      "IE-PENSION-DEFAULT-MID",
      "IE-PENSION-SRCOP-SPLIT",
      "IE-PENSION-YTD-EMPLOYER-EXCLUSION",
      "IE-PENSION-ROUNDING-HALF-UP",
      "IE-PENSION-ZERO-SALARY",
      "IE-PENSION-YTD-EXCEEDS-CAP"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
