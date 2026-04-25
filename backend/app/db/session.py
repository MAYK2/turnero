"""
Configuración del motor de base de datos y sesiones SQLAlchemy.
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from typing import Generator

from app.core.config import settings

# ── Engine ───────────────────────────────────────────────────────────────────
# pool_pre_ping=True: verifica la conexión antes de usarla (evita conexiones muertas)
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=300,   # Recicla conexiones cada 5 min (evita timeouts de MariaDB)
    pool_size=10,
    max_overflow=20,
    echo=settings.DEBUG,  # Log SQL queries en modo debug
)

# ── SessionLocal ─────────────────────────────────────────────────────────────
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


# ── Dependencia de FastAPI ────────────────────────────────────────────────────
def get_db() -> Generator[Session, None, None]:
    """
    Generador que proporciona una sesión de base de datos por request.
    Garantiza el cierre de la sesión aunque ocurra una excepción.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
