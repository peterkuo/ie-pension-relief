'use strict';

const el = id => document.getElementById(id);
const stateKey = 'ie-pension-relief.state.v1';
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  salaryEur: 75_000,
  ageBracket: '30-39',
  payeMode: '40',
  srcopEur: DEFAULT_SRCOP_SINGLE_EUR,
  contribEur: 10_000,
  ytdPaidEur: 0,
  employerEur: 0
});

const PRESETS = Object.freeze({
  grad: { salaryEur: 40_000, ageBracket: 'u30', payeMode: '20', srcopEur: DEFAULT_SRCOP_SINGLE_EUR, contribEur: 4_000, ytdPaidEur: 0, employerEur: 2_000 },
  mid: { salaryEur: 75_000, ageBracket: '30-39', payeMode: '40', srcopEur: DEFAULT_SRCOP_SINGLE_EUR, contribEur: 10_000, ytdPaidEur: 0, employerEur: 4_000 },
  cap: { salaryEur: 130_000, ageBracket: '40-49', payeMode: '40', srcopEur: DEFAULT_SRCOP_SINGLE_EUR, contribEur: 28_750, ytdPaidEur: 0, employerEur: 8_000 },
  pre: { salaryEur: 95_000, ageBracket: '55-59', payeMode: '40', srcopEur: DEFAULT_SRCOP_SINGLE_EUR, contribEur: 25_000, ytdPaidEur: 5_000, employerEur: 6_000 }
});

let state = loadState();
let activeTab = 'calc';
let lastUndoSnapshot = null;
let toastTimer = 0;

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage restrictions cleanly.
  }
}

function formatEur(cents) {
  const whole = cents % 100 === 0;
  return '€' + (cents / 100).toLocaleString('en-IE', {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2
  });
}

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function initStatic() {
  const t = messages.en;
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('version').textContent = RELEASE;
  el('help').setAttribute('aria-label', t.help);
  el('close').setAttribute('aria-label', t.close);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const params = new URLSearchParams({ app: 'ie-pension-relief', v: RELEASE, lang: 'en' });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
}

function switchTab(next) {
  activeTab = next === 'summary' ? 'summary' : 'calc';
  el('tabCalc').setAttribute('aria-selected', String(activeTab === 'calc'));
  el('tabSummary').setAttribute('aria-selected', String(activeTab === 'summary'));
  el('panelInputs').classList.toggle('is-active', activeTab === 'calc');
  el('panelSummary').classList.toggle('is-active', activeTab === 'summary');
  el('mobileLiveBar').hidden = activeTab === 'summary';
}

function render() {
  for (const btn of document.querySelectorAll('[data-preset]')) {
    const sample = PRESETS[btn.dataset.preset];
    btn.setAttribute('aria-pressed', String(!!sample && Object.entries(sample).every(([k, v]) => state[k] === v)));
  }
  const t = messages.en;
  const res = evaluatePension(state, Date.now());
  state = res.config;

  // Cross-year reviewDue yellow warning (R130): keep calculation open
  const reviewWarn = el('reviewWarning');
  if (reviewWarn) {
    const expired = res.reviewExpired || isReviewDueExpired(Date.now());
    reviewWarn.hidden = !expired;
    if (expired) {
      el('reviewWarningText').textContent =
        `Tax rules shown are for ${LAW_META.taxYear} (review due ${LAW_META.reviewDue}). Please verify latest ${LAW_META.authority} limits before filing; calculation remains open.`;
    }
  }

  // Inputs sync (avoid overwriting focused input mid-typing)
  const syncNum = (id, val) => {
    const node = el(id);
    if (node && document.activeElement !== node) node.value = String(val);
  };
  syncNum('salaryInput', state.salaryEur);
  syncNum('contribInput', state.contribEur);
  syncNum('ytdInput', state.ytdPaidEur);
  syncNum('employerInput', state.employerEur);
  syncNum('srcopInput', state.srcopEur);

  for (const btn of document.querySelectorAll('[data-age]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.age === state.ageBracket));
  }
  for (const btn of document.querySelectorAll('[data-paye]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.paye === state.payeMode));
  }
  el('srcopField').hidden = state.payeMode !== 'split';
  if (state.payeMode === 'split') {
    el('srcopSplitHint').textContent =
      `Relieved split: ${formatEur(res.band40RelievedCents)} at 40% + ${formatEur(res.band20RelievedCents)} at 20%`;
  }

  const capChip = el('salaryPctChip');
  capChip.textContent = res.isEarningsCapped ? 'Cap €115k Applied' : 'Cap: €115,000';
  capChip.classList.toggle('is-capped', res.isEarningsCapped);
  el('salaryCapNote').textContent = res.isEarningsCapped ? t.salaryCapNoteOn : t.salaryCapNoteOff;

  const pctStr = res.plannedPctOfSalary.toFixed(1);
  if (res.excessCents > 0) {
    el('contribMeta').textContent = `${pctStr}% of salary · ${formatEur(res.excessCents)} over annual cap`;
  } else {
    el('contribMeta').textContent = `${pctStr}% of salary · ${formatEur(res.headroomAfterPlannedCents)} remaining headroom`;
  }

  // Hero & mobile live strip
  const payeText = state.payeMode === 'split'
    ? `SRCOP ${formatEur(Math.round(state.srcopEur * 100))} (${formatEur(res.band40RelievedCents)} @40% + ${formatEur(res.band20RelievedCents)} @20%)`
    : `${state.payeMode}% PAYE`;
  el('heroBracketLabel').textContent = `Age ${res.bracket.shortLabel} (${res.bracket.ratePct}% cap) · ${payeText}`;

  const pill = el('statusPill');
  if (res.isOverCap) {
    pill.textContent = t.statusOver;
    pill.classList.add('is-over');
  } else if (res.headroomAfterPlannedCents === 0 && res.maxReliefCents > 0) {
    pill.textContent = t.statusFull;
    pill.classList.remove('is-over');
  } else {
    pill.textContent = t.statusWithin;
    pill.classList.remove('is-over');
  }

  el('heroSaved').textContent = formatEur(res.taxSavedCents);
  el('heroNetCost').textContent = formatEur(res.netCostCents);
  el('mlbCap').textContent = formatEur(res.maxReliefCents);
  el('mlbSaved').textContent = formatEur(res.taxSavedCents);
  el('mlbNet').textContent = formatEur(res.netCostCents);

  // Utilisation bar
  el('meterText').textContent = `${formatEur(res.totalPersonalCents)} / ${formatEur(res.maxReliefCents)}`;
  const denom = Math.max(1, res.maxReliefCents);
  const ytdPct = Math.min(100, (res.ytdPaidCents / denom) * 100);
  const planPct = Math.min(100 - ytdPct, (res.plannedCents / denom) * 100);
  el('capBarYtd').style.width = ytdPct.toFixed(1) + '%';
  el('capBarPlan').style.width = planPct.toFixed(1) + '%';
  el('capBarPlan').classList.toggle('is-over', res.isOverCap);

  // 4-cell breakdown
  el('bdCapVal').textContent = formatEur(res.maxReliefCents);
  el('bdRelievableVal').textContent = formatEur(res.relievablePlannedCents);
  el('bdMonthlyVal').textContent = `${formatEur(res.monthlyGrossCents)} / ${formatEur(res.monthlyNetCostCents)}`;
  el('bdTotalPotVal').textContent = formatEur(res.totalIntoPensionCents);

  const excessEl = el('excessBanner');
  if (res.excessCents > 0) {
    excessEl.hidden = false;
    excessEl.textContent = t.excessWarn.replace('€{excess}', formatEur(res.excessCents));
  } else {
    excessEl.hidden = true;
  }

  // Reference table
  const tbody = el('limitsBody');
  tbody.replaceChildren();
  for (const row of res.bracketsComparison) {
    const tr = document.createElement('tr');
    if (row.isCurrent) tr.className = 'is-current';
    const tdAge = document.createElement('td');
    tdAge.textContent = row.label;
    const tdRate = document.createElement('td');
    tdRate.className = 'num';
    tdRate.textContent = row.ratePct + '%';
    const tdLim = document.createElement('td');
    tdLim.className = 'num';
    tdLim.textContent = formatEur(row.limitAtSalaryCents);
    const tdMax = document.createElement('td');
    tdMax.className = 'num';
    tdMax.textContent = formatEur(row.maxAtCapCents);
    tr.append(tdAge, tdRate, tdLim, tdMax);
    tbody.append(tr);
  }
}

function patchState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

// Event bindings
el('tabCalc').onclick = () => switchTab('calc');
el('tabSummary').onclick = () => switchTab('summary');
el('help').onclick = () => dialog.showModal();

for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    const p = PRESETS[btn.dataset.preset];
    if (p) patchState(p);
  };
}

for (const btn of document.querySelectorAll('[data-age]')) {
  btn.onclick = () => patchState({ ageBracket: btn.dataset.age });
}

for (const btn of document.querySelectorAll('[data-paye]')) {
  btn.onclick = () => patchState({ payeMode: btn.dataset.paye });
}

el('salaryDown').onclick = () => patchState({ salaryEur: Math.max(0, state.salaryEur - 5_000) });
el('salaryUp').onclick = () => patchState({ salaryEur: Math.min(MAX_EUR, state.salaryEur + 5_000) });
el('contribDown').onclick = () => patchState({ contribEur: Math.max(0, state.contribEur - 500) });
el('contribUp').onclick = () => patchState({ contribEur: Math.min(MAX_EUR, state.contribEur + 500) });

el('matchMaxBtn').onclick = () => {
  const res = evaluatePension(state, Date.now());
  patchState({ contribEur: res.remainingCapBeforePlannedCents / 100 });
};

el('srcopSingleBtn').onclick = () => patchState({ srcopEur: DEFAULT_SRCOP_SINGLE_EUR });
el('srcopMarriedBtn').onclick = () => patchState({ srcopEur: DEFAULT_SRCOP_MARRIED_ONE_EUR });

function bindNumericInput(id, key) {
  const input = el(id);
  input.oninput = () => {
    const raw = input.value.trim();
    if (raw === '') {
      patchState({ [key]: 0 });
      return;
    }
    const v = Number(raw);
    if (Number.isFinite(v) && v >= 0) patchState({ [key]: v });
  };
  input.onblur = () => { input.value = String(state[key]); };
}

bindNumericInput('salaryInput', 'salaryEur');
bindNumericInput('contribInput', 'contribEur');
bindNumericInput('ytdInput', 'ytdPaidEur');
bindNumericInput('employerInput', 'employerEur');
bindNumericInput('srcopInput', 'srcopEur');

async function copyText(text, successMsg, failMsg) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? successMsg : failMsg);
  } catch {
    showToast(failMsg);
  }
}

el('copySummary').onclick = () => {
  const res = evaluatePension(state, Date.now());
  const parts = [
    `IE Pension Tax Relief (${LAW_META.taxYear})`,
    `Gross earnings: ${formatEur(res.salaryCents)} (capped at ${formatEur(res.cappedEarningsCents)})`,
    `Age bracket: ${res.bracket.label} (${res.bracket.ratePct}% limit = ${formatEur(res.maxReliefCents)})`,
    `Planned personal: ${formatEur(res.plannedCents)} | Relievable: ${formatEur(res.relievablePlannedCents)}`
  ];
  if (res.ytdPaidCents > 0) parts.push(`Prior YTD paid: ${formatEur(res.ytdPaidCents)}`);
  if (state.payeMode === 'split') {
    parts.push(`PAYE split: ${formatEur(res.band40RelievedCents)} @ 40% + ${formatEur(res.band20RelievedCents)} @ 20%`);
  }
  parts.push(
    `PAYE relief saved: ${formatEur(res.taxSavedCents)} | Net cost: ${formatEur(res.netCostCents)}`,
    `Monthly gross/net: ${formatEur(res.monthlyGrossCents)} / ${formatEur(res.monthlyNetCostCents)}`,
    `Employer match (excluded from cap): ${formatEur(res.employerCents)}`
  );

  copyText(parts.join('\n'), messages.en.copied, messages.en.copyFallback);
};

el('printBtn').onclick = () => {
  if (typeof window.print === 'function') window.print();
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages.en.resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages.en;
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    copyText(summary, t.shareCopied, t.shareFailed);
  };
}

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

initStatic();
render();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
