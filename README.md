# LASI — Loivora Agricultural Super Intelligence

LASI is an agricultural intelligence and accessibility platform by Loivora.

## Current prototype

The React + TypeScript + Vite frontend includes:
- Responsive workspace navigation and overview.
- Field register with local-browser save, delete and JSON export.
- Agricultural Twin field-profile interface for maize, rice, cassava and tomato.
- Transparent illustrative risk-screening worksheet.
- What-if scenario interface with clearly labelled qualitative outputs.
- Candidate dataset catalogue with source links and licence-review reminders.
- Research & Verification desk based on the LASI six-step verification procedure.
- Market intelligence workspace that distinguishes benchmark prices from farm-gate prices.

## Important limitations

This is a frontend prototype, not a production agricultural advisory system.
- Field records are stored in the current browser only. There is no user authentication, shared database, cloud sync or role-based access yet.
- Weather, soil, satellite, market and farm-management data feeds are not connected.
- Risk screening is an illustrative heuristic, not a calibrated model, probability or forecast.
- Scenario Lab outputs are qualitative prompts, not yield predictions or agronomic recommendations.
- No crop model, AI model or backend API is connected.
- Dataset entries are candidates only. Verify the exact dataset licence, version, attribution and commercial-use terms before reuse.

Do not use this prototype to make consequential farming, pesticide, irrigation, fertilizer or financial decisions.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Deployment

The project is a Vite single-page application. It can be deployed to Vercel by importing the GitHub repository and selecting:
- Framework preset: Vite
- Build command: npm run build
- Output directory: dist
- Root directory: /

The `development` branch is the active development branch. Configure production deployment only after reviewing and merging the tested changes into the chosen production branch.

## Product principles

- Keep data sources traceable and distinguish verified data from estimates.
- Show uncertainty and model limitations.
- Keep consequential decisions under appropriate human oversight.
- Design for mobile devices and unreliable connectivity.
- Never commit API keys, secrets or private farmer data.

## Quality checks

GitHub Actions runs a TypeScript check and production build on pushes and pull requests targeting `development`.
