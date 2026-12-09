# LASI

**Loivora Agricultural Super Intelligence** — an agricultural intelligence and accessibility platform by Loivora.

## Development status

The initial React + TypeScript application shell is being developed on the `development` branch. The current dashboard is a frontend foundation only: it does not yet connect to live farm, weather, market, or AI services. Empty states are intentional; no sample values are presented as real agricultural data.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

## Product principles

- Design for different devices and unreliable connectivity.
- Keep data sources traceable and distinguish verified data from estimates.
- Show uncertainty and confidence where relevant.
- Keep consequential decisions under appropriate human oversight.

## Quality checks

GitHub Actions runs a TypeScript check and production build on pushes and pull requests targeting `development`.

## Current foundation

- Responsive dashboard shell
- Navigation for the planned LASI modules
- Explicit empty states while data services are not yet connected
- TypeScript and Vite build setup

## Branch workflow

Build on `development`. Use focused feature branches and pull requests for team contributions. Do not commit secrets, API keys, or private farmer data.
