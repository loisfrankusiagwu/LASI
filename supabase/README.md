# LASI Supabase database setup

This folder contains the first expandable, multi-organisation database migration for LASI.

## Migration

- `migrations/202612130001_initial_expandable_schema.sql`

It creates the initial tenant-aware foundation for profiles, organisations and memberships; countries and regions; crop catalogues and varieties; farms and crop records; field observations; research and data-source records; model registry and predictions; scenario runs; alerts; and audit logs.

It seeds Nigeria and the initial maize, rice, cassava and tomato catalogue entries. New crops, regions, countries and model versions can be added as records rather than requiring a new table for each crop or country.

## Apply it in Supabase

1. Open the LASI Supabase project.
2. Open **SQL Editor** and create a new query.
3. Open the migration file in this repository and copy its complete contents.
4. Paste the SQL into the editor and run it once.
5. Confirm the query completes successfully before connecting application features to these tables.

The migration has not been run against the Supabase project by this repository commit. A repository commit or successful GitHub Pages deployment does not execute database SQL.

## Important security notes

- Row Level Security is enabled on all tables created here.
- Operational records are scoped to an organisation. Users must be active members to read that organisation's records; designated roles can write.
- The `create_organization` database function creates an organisation for the signed-in user and assigns that user the initial owner role.
- A profile row is created automatically when a Supabase Auth user signs up.
- Reference catalogues (countries, regions, crops, varieties and data sources) are readable by authenticated users. They are not open for client-side writes in this initial migration.
- Do not put a Supabase service-role key, database password or other secret in GitHub or browser code.
- Do not store real farmer records until the team has tested RLS with separate test accounts and reviewed the access model.

## Current scope

This is the database foundation, not a finished production data platform. It does not yet configure Storage buckets, file upload policies, weather/market integrations, AI inference, offline synchronisation, notification delivery, billing, or production audit-event capture. Those should be added as separate migrations when the corresponding feature is ready.
