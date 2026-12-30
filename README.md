# Filesure — Intelligent Company Search

A professional, client-side corporate registry search platform built for **chartered accountants, corporate lawyers, and business owners**. Powered by a hybrid **Damerau-Levenshtein + exact/prefix CIN boost** search engine, rename history tracking (`old_name`), cross-faceted filtering, and Excel-ready CSV export across the **original 600-company dataset** preserved in `src/data/original-companies.csv`.

> **Disclaimer:** All 600 company records, 21-character CIN numbers, former names, statuses, and paid-up capital figures come directly from the provided fictional project dataset (`src/data/original-companies.csv`). Do not use them for statutory filings.

---

## Key Features

- **Exact Original 600-Company Dataset:** Preserved verbatim (`company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, `paid_up_capital_inr`) with 10 Indian states, 4 statuses, and 90 former names.
- **Intelligent Fuzzy Search:** Handles typos, insertions, deletions, substitutions, adjacent transpositions (Damerau-Levenshtein), and extra whitespace/casing variations.
- **Multi-Field Attribution:** Searches registered company name, previous company name (`old_name`), and CIN number with inline highlight spans, match-type pills (`Exact CIN`, `Exact Name`, `Fuzzy Spelling`, `Exact Former Name`), and explanations.
- **State & Status Filters:** Single/multi-select filters across all 10 states and 4 statuses with live cross-facet counts, dedicated **Clear filters (keep search)**, and URL query sync (`?q=&state=&status=&sort=`).
- **Responsive SaaS Interface:** Desktop data table with Card view toggle, mobile card layout + slide-over filter drawer, keyboard shortcuts (`/` to focus search, `Esc` to clear/close), and a slide-over **Company Details Drawer** featuring CIN structure breakdown.
- **Excel-Ready CSV Export:** Download all **600** companies or **Export Filtered (N)** records as RFC 4180 CSV files with UTF-8 BOM encoding, formula-injection protection, and meaningful dated filenames.

---

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite 6
- **Styling:** Tailwind CSS v4 + `lucide-react`
- **Search Engine:** Custom Damerau-Levenshtein + exact/prefix CIN booster + `fuse.js` v7 for *“Did you mean?”* suggestions
- **Testing:** Vitest
- **Dataset Pipeline:** `scripts/import-original-csv.mjs` & `scripts/validate-dataset.mjs`

---

## Local Development

> **Windows PowerShell note:** If `npm` is blocked by execution policy (`npm.ps1`), use `npm.cmd` instead.

```bash
# Install dependencies
npm install

# Re-import or validate the original 600-company dataset
npm run data:import
npm run data:validate

# Start development server
npm run dev

# Run checks
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Free Public Deployment

This application is a 100% static SPA with zero backend dependencies and deploys cleanly to **Vercel** (recommended), **Netlify**, or **GitHub Pages** (`npm run build` → `dist/`).
