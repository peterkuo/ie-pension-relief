'use strict';

// (A)-class Ireland-specific app (Beta): English (en) single-language UI per R127.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "IE Pension Tax Relief",
    "regionBadge": "IE Only",
    "help": "Help & Revenue Rules",
    "close": "Close",
    "tabCalc": "Calculator",
    "tabSummary": "Summary & A4",
    "presetsLabel": "Quick scenarios",
    "presetGrad": "Grad €40k (<30)",
    "presetMid": "Mid €75k (30s)",
    "presetCap": "Capped €130k (40s)",
    "presetPre": "Pre-Retire €95k (55+)",
    "salaryLabel": "Gross Annual Earnings (€)",
    "salaryCapNoteOn": "Revenue €115,000 earnings cap applied for relief limits.",
    "salaryCapNoteOff": "Below Revenue €115,000 earnings cap (100% of salary counts).",
    "ageLabel": "Age reached at any time in tax year",
    "payeLabel": "Marginal PAYE income tax rate",
    "paye40": "40% Higher",
    "paye20": "20% Standard",
    "payeSplit": "SRCOP Split",
    "contribLabel": "Planned Contribution (€/yr)",
    "matchMaxBtn": "Match Max Cap",
    "advancedSummary": "Prior YTD & Employer Match (Exceptions)",
    "ytdLabel": "Personal / AVC already paid this year (€)",
    "employerLabel": "Employer contribution (€ — excluded from limit)",
    "employerHint": "Employer contributions do not reduce your age-related personal relief cap.",
    "srcopLabel": "PAYE Standard Rate Cut-Off Point (€)",
    "srcopSingleBtn": "€44k Single",
    "srcopMarriedBtn": "€53k Married (1 inc.)",
    "statusWithin": "Within Revenue Limit",
    "statusFull": "At Max Relief Cap",
    "statusOver": "Over Annual Cap",
    "heroTaxSavedLabel": "PAYE Tax Relief Saved",
    "heroNetCostLabel": "Net Out-of-Pocket Cost",
    "heroCapLabel": "Max Relievable Cap",
    "meterTitle": "Annual Personal Relief Utilisation",
    "bdCap": "Max Relief Cap",
    "bdRelievable": "Relievable Amount",
    "bdMonthly": "Monthly Gross / Net",
    "bdTotalPot": "Total Into Pension",
    "excessWarn": "€{excess} exceeds your annual age cap and gets 0% relief this year (may be carried forward to future years if eligible).",
    "prsiUscNote": "Employee pension relief reduces PAYE income tax only; PRSI & USC still apply.",
    "tableTitle": "Revenue Age-Related Relief Limits (2025–2026)",
    "colAge": "Age Bracket",
    "colRate": "Max %",
    "colSalaryMax": "Your Limit",
    "colCapMax": "At €115k Cap",
    "copySummary": "Copy summary",
    "printA4": "Print / A4",
    "reset": "Reset",
    "copied": "Summary copied to clipboard.",
    "copyFallback": "Copy failed. Please select and copy text from the summary.",
    "resetDone": "Inputs reset to default example.",
    "undo": "Undo",
    "reviewWarning": "Tax rules shown are for 2025–2026 (review date reached). Please verify latest Revenue Ireland thresholds before filing; calculation remains open.",
    "disclaimerShort": "Local estimate only (Ireland Revenue 2025–2026 rules). Not formal tax, pension, or legal advice.",
    "rulesHeading": "Ireland Revenue 2025–2026 Rules",
    "rulesBody1": "Personal contributions to Occupational Pension Schemes, PRSAs, AVCs, and RACs qualify for income tax relief at your marginal PAYE rate (20% or 40%), subject to age-related percentage limits (15% under 30 up to 40% at 60+) and an annual earnings ceiling of €115,000.",
    "rulesBody2": "Your age bracket is based on the age you turn at any time during the tax year. Employer contributions are separate and do not count toward your personal age-related limit. Relief applies to PAYE income tax only (PRSI and USC remain payable).",
    "regionHeading": "Applicable Region & Disclaimer",
    "regionNotice": "Built specifically for Ireland (IE) Revenue pension tax relief rules (2025–2026). All calculations run 100% locally in your browser with zero data upload. Figures are for estimation only and do not constitute formal tax, financial, or legal advice — confirm your exact credits and SRCOP with Revenue or a qualified tax adviser.",
    "printHeading": "Ireland Pension Tax Relief Summary",
    "printSub": "Tax Year 2025–2026 · Revenue Commissioners Age-Related Limits (€115,000 Earnings Cap)",
    "share": "Share",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "feedback": "Report issue / suggestion / wish",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online."
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
