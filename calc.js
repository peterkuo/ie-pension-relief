'use strict';

// Ireland Revenue age-related pension contribution tax relief engine (2025-2026).
// Single-engine adapter powered by calculator-kit (calc-kit.js + calc-descriptor.js).
// Zero duplicate statutory formulas: all monetary math runs in BigInt integer euro cents
// inside the locked deterministic DAG engine. Date checks use Date.UTC() to avoid DST drift.

const _ck = (typeof module !== 'undefined' && module.exports)
  ? require('./calc-kit.js')
  : (typeof globalThis !== 'undefined' ? globalThis.CalculatorKit : null);
const _desc = (typeof module !== 'undefined' && module.exports)
  ? require('./calc-descriptor.js')
  : (typeof globalThis !== 'undefined' ? globalThis.CalculatorDescriptor : null);

if (!_ck || !_desc) {
  throw new Error('ie-pension-relief: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
}

const _engine = _ck.createCalculatorEngine(_desc);
const _params = _desc.params[_desc.ruleSets[0].paramsRef];

const LAW_META = Object.freeze({
  region: _desc.LAW_META.region,
  taxYear: _desc.LAW_META.taxYear,
  effectiveFrom: _desc.LAW_META.effectiveFrom,
  reviewDue: _desc.LAW_META.reviewDue,
  authority: _desc.LAW_META.authority,
  officialUrl: _desc.LAW_META.officialUrl
});

const EARNINGS_CAP_CENTS = Number(_params.earningsCapCents);
const EARNINGS_CAP_EUR = EARNINGS_CAP_CENTS / 100;
const MAX_CENTS = Number(_params.maxMoneyCents);
const MAX_EUR = MAX_CENTS / 100;
const DEFAULT_SRCOP_SINGLE_EUR = 44_000;
const DEFAULT_SRCOP_MARRIED_ONE_EUR = 53_000;

const AGE_BRACKETS = Object.freeze([
  Object.freeze({ id: 'u30', label: 'Under 30', shortLabel: '< 30', ratePct: Number(_params.ageRates.u30.ratePct) }),
  Object.freeze({ id: '30-39', label: '30 – 39', shortLabel: '30–39', ratePct: Number(_params.ageRates['30-39'].ratePct) }),
  Object.freeze({ id: '40-49', label: '40 – 49', shortLabel: '40–49', ratePct: Number(_params.ageRates['40-49'].ratePct) }),
  Object.freeze({ id: '50-54', label: '50 – 54', shortLabel: '50–54', ratePct: Number(_params.ageRates['50-54'].ratePct) }),
  Object.freeze({ id: '55-59', label: '55 – 59', shortLabel: '55–59', ratePct: Number(_params.ageRates['55-59'].ratePct) }),
  Object.freeze({ id: '60p', label: '60 or over', shortLabel: '60+', ratePct: Number(_params.ageRates['60p'].ratePct) })
]);

const PAYE_MODES = Object.freeze(['40', '20', 'split']);

const BRACKET_OUTPUT_KEYS = Object.freeze({
  u30: ['limitU30Cents', 'maxCapU30Cents'],
  '30-39': ['limit3039Cents', 'maxCap3039Cents'],
  '40-49': ['limit4049Cents', 'maxCap4049Cents'],
  '50-54': ['limit5054Cents', 'maxCap5054Cents'],
  '55-59': ['limit5559Cents', 'maxCap5559Cents'],
  '60p': ['limit60pCents', 'maxCap60pCents']
});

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

function centsToDecimalStr(cents) {
  const safe = Math.max(0, Math.round(cents));
  const whole = Math.floor(safe / 100);
  const frac = safe % 100;
  if (frac === 0) return String(whole);
  return `${whole}.${String(frac).padStart(2, '0')}`;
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

function evaluateStrict(input = {}, options = {}) {
  const evalDate = options.evaluationDate !== undefined ? options.evaluationDate : LAW_META.effectiveFrom;
  return _engine.evaluate(input, { evaluationDate: evalDate });
}

function evaluatePension(input = {}, nowMs = Date.now()) {
  const cfg = normalizeConfig(input);
  const bracket = getAgeBracket(cfg.ageBracket);

  const engineInput = {
    salaryEur: centsToDecimalStr(Math.round(cfg.salaryEur * 100)),
    ageBracket: cfg.ageBracket,
    payeMode: cfg.payeMode,
    srcopEur: centsToDecimalStr(Math.round(cfg.srcopEur * 100)),
    contribEur: centsToDecimalStr(Math.round(cfg.contribEur * 100)),
    ytdPaidEur: centsToDecimalStr(Math.round(cfg.ytdPaidEur * 100)),
    employerEur: centsToDecimalStr(Math.round(cfg.employerEur * 100))
  };

  const res = _engine.evaluate(engineInput, { evaluationDate: LAW_META.effectiveFrom });
  if (!res || !res.actionsAllowed || !res.snapshot) {
    throw new Error('ie-pension-relief engine evaluation failed: ' + (res?.reason || 'unknown'));
  }

  const out = res.snapshot.outputs;
  const num = key => Number(out[key]);

  const salaryCents = num('salaryCents');
  const plannedCents = num('plannedCents');
  const taxSavedCents = num('taxSavedCents');
  const maxReliefCents = num('maxReliefCents');
  const totalPersonalCents = num('totalPersonalCents');

  const effectiveReliefPct = plannedCents > 0 ? (taxSavedCents / plannedCents) * 100 : 0;
  const plannedPctOfSalary = salaryCents > 0 ? (plannedCents / salaryCents) * 100 : 0;
  const capUtilizationPct = maxReliefCents > 0
    ? Math.min(100, (totalPersonalCents / maxReliefCents) * 100)
    : (totalPersonalCents > 0 ? 100 : 0);

  const bracketsComparison = AGE_BRACKETS.map(b => {
    const [limKey, maxKey] = BRACKET_OUTPUT_KEYS[b.id];
    return {
      id: b.id,
      label: b.label,
      shortLabel: b.shortLabel,
      ratePct: b.ratePct,
      limitAtSalaryCents: num(limKey),
      maxAtCapCents: num(maxKey),
      isCurrent: b.id === bracket.id
    };
  });

  return {
    config: cfg,
    bracket,
    salaryCents,
    cappedEarningsCents: num('cappedEarningsCents'),
    isEarningsCapped: Boolean(out.isEarningsCapped),
    earningsCapCents: EARNINGS_CAP_CENTS,
    maxReliefCents,
    ytdPaidCents: num('ytdPaidCents'),
    plannedCents,
    employerCents: num('employerCents'),
    totalPersonalCents,
    remainingCapBeforePlannedCents: num('remainingCapBeforePlannedCents'),
    relievablePlannedCents: num('relievablePlannedCents'),
    excessCents: num('excessCents'),
    headroomAfterPlannedCents: num('headroomAfterPlannedCents'),
    isOverCap: Boolean(out.isOverCap),
    band40RelievedCents: num('band40RelievedCents'),
    band20RelievedCents: num('band20RelievedCents'),
    taxSavedCents,
    netCostCents: num('netCostCents'),
    monthlyGrossCents: num('monthlyGrossCents'),
    monthlyTaxSavedCents: num('monthlyTaxSavedCents'),
    monthlyNetCostCents: num('monthlyNetCostCents'),
    effectiveReliefPct,
    plannedPctOfSalary,
    capUtilizationPct,
    totalIntoPensionCents: num('totalIntoPensionCents'),
    bracketsComparison,
    reviewExpired: isReviewDueExpired(nowMs),
    deadlineInfo: getTaxYearDeadlineInfo(nowMs),
    engineVersion: _ck.ENGINE_VERSION,
    ruleSetId: res.snapshot.ruleSetId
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
    evaluateStrict,
    evaluatePension
  };
}
