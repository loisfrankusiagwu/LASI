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

## Enable real authentication (free Supabase tier)

1. Create a project at https://supabase.com/.
2. In Supabase, open **Authentication → URL Configuration**.
3. Set the Site URL to your deployed GitHub Pages URL, for example `https://YOUR-USERNAME.github.io/LASI/`.
4. Add that same URL to the Redirect URLs list.
5. Open **Project Settings → API** and copy the Project URL and the **anon/public** key.
6. Replace the two placeholders in `config.js`:
   - `supabaseUrl`
   - `supabaseAnonKey`
7. Commit the updated `config.js`. The anon/public key is designed for browser use; never put a Supabase `service_role` key, database password or other secret in this repository.
8. In Supabase Auth settings, configure email confirmation and password policies as appropriate. Test signup, confirmation, login, logout and password reset.

The app does not provide secure accounts until these steps are completed. “Explore prototype” is an unauthenticated preview and must not be treated as a protected account.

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
