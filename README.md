# PH Budget Tracker

A static Single Page Application visualizing the **FY2027 Philippine National Budget Progression** (National Expenditure Program → House Bill 10858 → Senate Committee Report) alongside the **May 11, 2026 House of Representatives Impeachment Plenary Vote** and **DPWH District Engineering Office (DEO) Infrastructure Allocations**.

## Data Sources

All budget figures are fetched directly client-side from [BetterGov.ph](https://budget.bettergov.ph)'s public, CORS-enabled endpoints (denominated in exact Philippine pesos):

1. **FY2027 National Expenditure Program (NEP) Overview**
   - `GET https://budget.bettergov.ph/api/v1/nep/2027`
   - National obligation program totals, FY2026 GAA baseline, and Automatic Appropriations (`AUTO`).
2. **FY2027 Senate Committee Report (on House Bill 10858)**
   - `GET https://budget-assets.bettergov.ph/senate/2027/overview.json` — Aggregate totals and the 4 project-level programs (DPWH, FMR, HFEP, NIA).
   - `GET https://budget-assets.bettergov.ph/senate/2027/departments.json` — All 44 departments and Special Purpose Funds with nested agency breakdowns.
   - `GET https://budget-assets.bettergov.ph/senate/2027/districts.json` — Per-DEO `house_php` and `senate_php` figures keyed by `office:*`.
3. **FY2027 House General Appropriations Bill (HB 10858) Districts**
   - `GET https://budget.bettergov.ph/api/v1/hgab/2027/districts?limit=300`
   - All 254 legislative districts with DEO attribution tiers (`A` = Lone DEO, `B` = Shared DEO), FY2026 GAA, FY2027 NEP, FY2027 House Bill 3rd reading, and like-for-like named project comparisons.
4. **May 11, 2026 House Impeachment Plenary Vote**
   - Bundled static dataset (`src/data/impeachment_votes_2026.json`) covering all 318 members of the 20th Congress on House Resolution No. 989 (257 Yes, 25 No, 9 Abstain, 13 Absent, 13 Did not vote, 1 Presiding), mapped to BetterGov's 254 legislative `district_id`s and 64 Party-list seats.

## Local Development

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

## Production Build & Cloudflare Pages

```bash
npm run build
npm run preview
```

To deploy on **Cloudflare Pages**:

- **Build command:** `npm run build`
- **Build output directory:** `dist`
- SPA routing fallback is configured via `public/_redirects` (`/* /index.html 200`).

## Attribution & Methodology Notes

- DPWH figures reflect **District Engineering Office (DEO)** allocations, not personal lawmaker funds. Representatives are listed solely to help readers locate their district.
- Shared DEOs (Tier B) report undivided office totals across co-served districts; summary vote-group averages default to Lone DEO (Tier A) districts to avoid double-counting.
- Senate 3rd reading and Bicameral Conference Committee amendments are not yet finalized in the Senate Committee Report dataset.
