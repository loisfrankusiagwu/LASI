from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    allowed_origins: str = "http://localhost:5173"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
app = FastAPI(
    title="LASI API",
    version="0.1.0",
    description="Initial API boundary for the LASI agricultural intelligence platform.",
)

origins = [origin.strip() for origin in settings.allowed_origins.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],
)


@app.get("/health", tags=["Operations"])
def health() -> dict[str, str]:
    """Return service status only; this endpoint does not imply database or AI readiness."""
    return {"status": "ok", "service": "lasi-api", "version": "0.1.0"}


@app.get("/v1", tags=["Operations"])
def api_version() -> dict[str, str]:
    return {"api": "LASI", "version": "v1", "stage": "scaffold"}
