'use strict';

// Ireland Revenue age-related pension contribution tax relief engine (2025–2026).
// Covers Occupational Pension Schemes, PRSAs, AVCs, and RACs.
// All monetary math is performed in integer euro cents to eliminate rounding drift.
// Date checks use Date.UTC() to avoid DST boundary off-by-one errors.

const LAW_META = Object.freeze({
  region: 'IE',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'Revenue Commissioners (Ireland)',
  officialUrl: 'https://www.revenue.ie/en/jobs-and-pensions/pension-relief/tax-relief-for-pension-contributions.aspx'
});

const EARNINGS_CAP_EUR = 115_000;
const EARNINGS_CAP_CENTS = EARNINGS_CAP_EUR * 100;
const MAX_EUR = 1_000_000;
const MAX_CENTS = MAX_EUR * 100;
const DEFAULT_SRCOP_SINGLE_EUR = 44_000;
const DEFAULT_SRCOP_MARRIED_ONE_EUR = 53_000;

const AGE_BRACKETS = Object.freeze([
  Object.freeze({ id: 'u30', label: 'Under 30', shortLabel: '< 30', ratePct: 15 }),
  Object.freeze({ id: '30-39', label: '30 – 39', shortLabel: '30–39', ratePct: 20 }),
  Object.freeze({ id: '40-49', label: '40 – 49', shortLabel: '40–49', ratePct: 25 }),
  Object.freeze({ id: '50-54', label: '50 – 54', shortLabel: '50–54', ratePct: 30 }),
  Object.freeze({ id: '55-59', label: '55 – 59', shortLabel: '55–59', ratePct: 35 }),
  Object.freeze({ id: '60p', label: '60 or over', shortLabel: '60+', ratePct: 40 })
]);

const PAYE_MODES = Object.freeze(['40', '20', 'split']);

function parseUtcDate(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  if (!m) return NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function isReviewDueExpired(nowMs = Date.now()) {
  const dueMs = parseUtcDate(LAW_META.reviewDue);
  if (!Number.isFinite(dueMs)) return false;
  return Number(nowMs) >= dueMs;
}

function getTaxYearDeadlineInfo(nowMs = Date.now()) {
  const now = new Date(Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now());
  const y = now.getUTCFullYear();
  const oct31Ms = Date.UTC(y, 9, 31, 23, 59, 59);
  const dec31Ms = Date.UTC(y, 11, 31, 23, 59, 59);
  const msPerDay = 86_400_000;
  return {
    utcYear: y,
    priorYearBackdateOpen: now.getTime() <= oct31Ms,
    daysToOct31: Math.max(0, Math.ceil((oct31Ms - now.getTime()) / msPerDay)),
    daysToYearEnd: Math.max(0, Math.ceil((dec31Ms - now.getTime()) / msPerDay))
  };
}

function toCents(eurInput, fallbackEur = 0, maxCents = MAX_CENTS) {
  const n = Number(eurInput);
  if (!Number.isFinite(n)) return Math.round(fallbackEur * 100);
  return Math.min(maxCents, Math.max(0, Math.round(n * 100)));
}

function getAgeBracket(id) {
  return AGE_BRACKETS.find(b => b.id === id) || AGE_BRACKETS[1];
}

function normalizeConfig(input = {}) {
  const salaryCents = toCents(input.salaryEur, 75_000);
  const bracket = getAgeBracket(input.ageBracket);
  const payeMode = PAYE_MODES.includes(String(input.payeMode)) ? String(input.payeMode) : '40';
  const srcopCents = toCents(input.srcopEur, DEFAULT_SRCOP_SINGLE_EUR, MAX_CENTS);
  const contribCents = toCents(input.contribEur, 10_000);
  const ytdPaidCents = toCents(input.ytdPaidEur, 0);
  const employerCents = toCents(input.employerEur, 0);

  return {
    salaryEur: salaryCents / 100,
    ageBracket: bracket.id,
    payeMode,
    srcopEur: srcopCents / 100,
    contribEur: contribCents / 100,
    ytdPaidEur: ytdPaidCents / 100,
    employerEur: employerCents / 100
  };
}

function evaluatePension(input = {}, nowMs = Date.now()) {
  const cfg = normalizeConfig(input);
  const bracket = getAgeBracket(cfg.ageBracket);
  const salaryCents = Math.round(cfg.salaryEur * 100);
  const srcopCents = Math.round(cfg.srcopEur * 100);
  const plannedCents = Math.round(cfg.contribEur * 100);
  const ytdPaidCents = Math.round(cfg.ytdPaidEur * 100);
  const employerCents = Math.round(cfg.employerEur * 100);

  const cappedEarningsCents = Math.min(salaryCents, EARNINGS_CAP_CENTS);
  const isEarningsCapped = salaryCents > EARNINGS_CAP_CENTS;

  const maxReliefCents = Math.round((cappedEarningsCents * bracket.ratePct) / 100);
  const remainingCapBeforePlannedCents = Math.max(0, maxReliefCents - ytdPaidCents);
  const totalPersonalCents = ytdPaidCents + plannedCents;
  const relievablePlannedCents = Math.min(plannedCents, remainingCapBeforePlannedCents);
  const excessCents = plannedCents - relievablePlannedCents;
  const headroomAfterPlannedCents = Math.max(0, maxReliefCents - totalPersonalCents);
  const isOverCap = totalPersonalCents > maxReliefCents;

  let band40RelievedCents = 0;
  let band20RelievedCents = 0;
  let taxSavedCents = 0;

  if (cfg.payeMode === '40') {
    band40RelievedCents = relievablePlannedCents;
    taxSavedCents = Math.round((band40RelievedCents * 40) / 100);
  } else if (cfg.payeMode === '20') {
    band20RelievedCents = relievablePlannedCents;
    taxSavedCents = Math.round((band20RelievedCents * 20) / 100);
  } else {
    const remainingHigherBandCents = Math.max(0, salaryCents - srcopCents - ytdPaidCents);
    band40RelievedCents = Math.min(relievablePlannedCents, remainingHigherBandCents);
    band20RelievedCents = relievablePlannedCents - band40RelievedCents;
    const tax40Cents = Math.round((band40RelievedCents * 40) / 100);
    const tax20Cents = Math.round((band20RelievedCents * 20) / 100);
    taxSavedCents = tax40Cents + tax20Cents;
  }

  const netCostCents = plannedCents - taxSavedCents;
  const monthlyGrossCents = Math.round(plannedCents / 12);
  const monthlyTaxSavedCents = Math.round(taxSavedCents / 12);
  const monthlyNetCostCents = monthlyGrossCents - monthlyTaxSavedCents;

  const effectiveReliefPct = plannedCents > 0 ? (taxSavedCents / plannedCents) * 100 : 0;
  const plannedPctOfSalary = salaryCents > 0 ? (plannedCents / salaryCents) * 100 : 0;
  const capUtilizationPct = maxReliefCents > 0 ? Math.min(100, (totalPersonalCents / maxReliefCents) * 100) : (totalPersonalCents > 0 ? 100 : 0);
  const totalIntoPensionCents = totalPersonalCents + employerCents;

  const bracketsComparison = AGE_BRACKETS.map(b => {
    const limitAtSalaryCents = Math.round((cappedEarningsCents * b.ratePct) / 100);
    const maxAtCapCents = Math.round((EARNINGS_CAP_CENTS * b.ratePct) / 100);
    return {
      id: b.id,
      label: b.label,
      shortLabel: b.shortLabel,
      ratePct: b.ratePct,
      limitAtSalaryCents,
      maxAtCapCents,
      isCurrent: b.id === bracket.id
    };
  });

  return {
    config: cfg,
    bracket,
    salaryCents,
    cappedEarningsCents,
    isEarningsCapped,
    earningsCapCents: EARNINGS_CAP_CENTS,
    maxReliefCents,
    ytdPaidCents,
    plannedCents,
    employerCents,
    totalPersonalCents,
    remainingCapBeforePlannedCents,
    relievablePlannedCents,
    excessCents,
    headroomAfterPlannedCents,
    isOverCap,
    band40RelievedCents,
    band20RelievedCents,
    taxSavedCents,
    netCostCents,
    monthlyGrossCents,
    monthlyTaxSavedCents,
    monthlyNetCostCents,
    effectiveReliefPct,
    plannedPctOfSalary,
    capUtilizationPct,
    totalIntoPensionCents,
    bracketsComparison,
    reviewExpired: isReviewDueExpired(nowMs),
    deadlineInfo: getTaxYearDeadlineInfo(nowMs)
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    EARNINGS_CAP_EUR,
    EARNINGS_CAP_CENTS,
    MAX_EUR,
    MAX_CENTS,
    DEFAULT_SRCOP_SINGLE_EUR,
    DEFAULT_SRCOP_MARRIED_ONE_EUR,
    AGE_BRACKETS,
    PAYE_MODES,
    parseUtcDate,
    isReviewDueExpired,
    getTaxYearDeadlineInfo,
    toCents,
    getAgeBracket,
    normalizeConfig,
    evaluatePension
  };
}
