"""
Configuración central de la aplicación.
Lee todas las variables desde el archivo .env — ningún secreto está hardcodeado.

Modo SSO: este servicio NO hace login propio.
La autenticación es delegada al Hub Matrix (IdP central).
"""
from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache


class Settings(BaseSettings):
    # ── Aplicación ──────────────────────────────────────────────────────────────────────
    APP_NAME: str = "GestionTurnos"
    APP_ENV: str = "development"
    DEBUG: bool = True

    # ── Base de Datos ────────────────────────────────────────────────────────────────
    DB_HOST: str
    DB_PORT: int = 3306
    DB_USER: str
    DB_PASSWORD: str
    DB_NAME: str

    @property
    def DATABASE_URL(self) -> str:
        return (
            f"mysql+pymysql://{self.DB_USER}:{self.DB_PASSWORD}"
            f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
            f"?charset=utf8mb4"
        )

    # ── SSO — Integación con Hub Matrix ────────────────────────────────────────────────
    # Debe coincidir EXACTAMENTE con la SECRET_KEY del Hub Matrix
    HUB_SECRET_KEY: str
    HUB_ALGORITHM: str = "HS256"
    HUB_COOKIE_NAME: str = "matrix_flow_session"  # Cookie emitida por el Hub

    # ── CORS ──────────────────────────────────────────────────────────────────────────────
    FRONTEND_URL: str = "http://localhost:3000"
    HUB_URL: str = "http://localhost:5050"  # URL del Hub para redirecciones

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
    )


@lru_cache
def get_settings() -> Settings:
    """Singleton cacheado — se lee .env una sola vez."""
    return Settings()


settings = get_settings()
