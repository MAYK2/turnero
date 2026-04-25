"""
Aplicación principal de FastAPI — GestionTurnos (modo SSO).

Autenticación: delegada al Hub Matrix (SSO con JWT HS256).
El sistema valida el JWT de la cookie "matrix_flow_session" emitida por el Hub.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import auth, empresas, profesionales, clientes, turnos, servicio, chatbot

# ── Instancia de la aplicación ───────────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "Sistema SaaS Multi-tenant de Gestión de Turnos. "
        "**Autenticación SSO** delegada al Hub Matrix. "
        "Aislamiento de datos por empresa (multi-tenant via JWT). "
        "Protección anti-doble-booking con bloqueos pesimistas (ACID)."
    ),
    version="1.0.0",
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
)

# ── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, settings.HUB_URL],
    allow_credentials=True,   # Requerido para que el browser envíe las cookies del Hub
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)

# ── Registro de Routers ───────────────────────────────────────────────────────
app.include_router(auth.router)           # /auth/me  /auth/check  (SSO info)
app.include_router(empresas.router)       # /empresas/me  /empresas/me PATCH
app.include_router(profesionales.router)  # CRUD /profesionales/
app.include_router(clientes.router)       # CRUD /clientes/
app.include_router(servicio.router)       # CRUD /servicios/
app.include_router(turnos.router)         # CRUD /turnos/ (con anti-doble-booking)
app.include_router(chatbot.router)        # Endpoints publicos para el Chatbot web


# ── Health Check ─────────────────────────────────────────────────────────────
@app.get("/health", tags=["Sistema"], summary="Health check")
def health_check() -> dict:
    return {
        "status":  "ok",
        "app":     settings.APP_NAME,
        "version": "1.0.0",
        "auth":    "SSO — Hub Matrix",
    }
