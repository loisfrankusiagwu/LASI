# LASI — Loivora Agricultural Super Intelligence

A responsive agricultural intelligence **prototype** for maize, rice, cassava and tomato, designed around Nigerian farm contexts.

## What is included

- Responsive workspace with overview dashboard and mobile navigation.
- Agricultural Digital Twin concept and five-layer architecture view.
- Risk intelligence register with transparent illustrative signals.
- Scenario Lab for planting-date, rainfall, irrigation and nutrient assumptions.
- Crop monitoring form with browser-local observation records.
- Market intelligence framework that distinguishes farm-gate prices from global benchmarks.
- Data Explorer with candidate dataset catalogue and licence-review status.
- Research & Verification workflow, source tiers and verdict framework.
- Alerts and signals interface, team workstream tracker and settings.
- Supabase email sign-up, login, session restore, logout and password-reset flow when configured.
- GitHub Pages deployment workflow and a lightweight cached app shell.

## Preview locally

Open `index.html` in a browser, or serve the folder with any static web server. For service-worker testing and auth redirects, use an HTTP(S) origin rather than opening the file directly.

## Supabase authentication

The LASI frontend is configured with the Supabase project URL and browser-safe publishable key in `config.js`. The app includes email sign-up, login, session persistence, logout and password-reset requests. Sign-up confirmation and password-reset links return to the LASI GitHub Pages URL.

Before authentication can work, open the Supabase project and complete these dashboard settings:

1. Go to **Authentication → URL Configuration**.
2. Set **Site URL** to `https://loisfrankusiagwu.github.io/LASI/`.
3. Add `https://loisfrankusiagwu.github.io/LASI/**` under **Redirect URLs** and save.
4. Under **Authentication → Providers → Email**, review the email-confirmation setting. If confirmation is enabled, new users must confirm their email before signing in.

The frontend key is intended for browser use. Never put a Supabase secret key, `service_role` key or database password in this repository.

**Important:** Authentication does not create a farm-data database or make records private by itself. Before storing farmer or field records, create the required tables, enable Row Level Security (RLS), add and test least-privilege policies, and verify that users can access only records they are authorized to see. GitHub Pages is a static frontend; it must never contain privileged database credentials.

## Publish free with GitHub Pages

1. Open the repository **Settings → Pages**.
2. Under **Build and deployment**, select **GitHub Actions** as the source.
3. Ensure the repository's Actions permissions allow the workflow to run.
4. Open the **Actions** tab and watch “Deploy LASI prototype to GitHub Pages”.
5. When it succeeds, open the Pages URL shown in the deployment environment. The usual URL format is `https://YOUR-USERNAME.github.io/LASI/`.

The workflow deploys the repository root whenever changes are pushed to `main`.

## Important prototype limitations

This is a frontend prototype, not a production agricultural decision system. Sample risk signals, coverage percentages and demo plot information are illustrative. Scenario Lab records assumptions but does not calculate yield. There are no live weather or market feeds, crop-diagnosis models, geospatial outbreak detection, SMS/WhatsApp delivery, shared team collaboration, backend database or cloud-synced farm records connected yet. Crop observation and verification records currently use browser-local storage on that device.

Do not use the sample information to make farm-critical decisions. Production use requires validated Nigerian field data, source/licence review, agronomist validation, secure backend services, role-based access control, privacy and consent controls, monitoring, backups and security testing.

## Planned production architecture

- Web and mobile clients: Next.js / React Native with an offline-first local queue.
- API: FastAPI (Python).
- Data: PostgreSQL + PostGIS and object storage.
- Modelling: crop-specific models / DSSAT / AquaCrop / APSIM where appropriate; ML models only after local calibration and independent validation; ONNX/LiteRT for edge deployment.
- Integrations: licensed weather, soil, production and market data; WhatsApp/SMS only after provider and consent setup.
- Governance: provenance, dataset licence cards, confidence and freshness labels, human review, audit trails and farmer data rights.

## Security note

GitHub Pages serves static files. Supabase Auth handles authentication when configured, but any future farm data APIs must independently enforce authorization and Row Level Security. Hiding a page in JavaScript is not access control. Never commit service keys or private credentials.
