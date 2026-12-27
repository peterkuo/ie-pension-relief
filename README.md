# IE Pension Tax Relief

An offline-first Ireland (IE) pension contribution tax relief calculator based on Revenue Commissioners age-related percentage limits (15% under 30 up to 40% at 60+), the €115,000 annual earnings ceiling, and 20% / 40% marginal PAYE income tax rates. Runs 100% locally on your device with zero uploads and prints cleanly to A4.

## Key Features

- **Revenue Age-Related Limits (`2025–2026`)**: Under 30 (`15%`), 30–39 (`20%`), 40–49 (`25%`), 50–54 (`30%`), 55–59 (`35%`), and 60+ (`40%`), capped at €115,000 relevant earnings.
- **PAYE Rate & SRCOP Band Split**: Supports 40% higher rate, 20% standard rate, or automatic split across your Standard Rate Cut-Off Point (€44,000 single / €53,000 married one-income / custom).
- **Prior YTD & Employer Exclusion**: Track personal/AVC contributions already paid this year, while keeping employer contributions separate (employer match does not consume your personal age-related limit).
- **Integer-Cent Precision & A4 Summary**: Exact euro-cent conservation (`tax saved + net cost = planned contribution`), live 6-bracket comparison table, and `@media print` A4 summary layout.
- **Offline & Single-File Portable**: Works offline via Service Worker or as a standalone `offline.html` download (`Ctrl+S` / `⌘S`).

## Disclaimer

For local estimation and reference only under Ireland Revenue 2025–2026 rules. This tool does not provide formal tax, pension, legal, or financial advice. Employee pension relief applies to PAYE income tax only; PRSI and USC remain payable.

## Development & Verification

Use Node.js 22.15+ or 24+ and Git from the repository root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author & License

Built by TaiOne. [MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
