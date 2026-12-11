# LASI API scaffold

This is the initial FastAPI service boundary. It is intentionally small and does not yet connect to PostgreSQL, object storage, weather services, messaging providers or AI models.

## Local development

Python 3.11+ is recommended.

\`\`\`bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
\`\`\`

- Health: http://localhost:8000/health
- API docs: http://localhost:8000/docs

## Next engineering steps

1. Add PostgreSQL/PostGIS migrations and SQLAlchemy models.
2. Add authentication, user roles and consent controls before storing real farmer data.
3. Add object-storage upload with file-type, size and malware checks.
4. Add idempotent observation sync endpoints and an encrypted client-side queue.
5. Add source provenance and audit events to all data-ingestion workflows.
6. Add weather adapters and agronomist-reviewed alert rules.
7. Connect validated crop-specific models only after field evaluation.

Never store secrets, access tokens, or identifiable farmer data in Git. Do not use the scaffold for production data until authentication, authorization, database migrations, backups, rate limiting and security review are implemented.
