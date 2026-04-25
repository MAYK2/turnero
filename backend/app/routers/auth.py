"""
Router SSO — Estado de la sesión del Hub.

NO hay login/logout local. La sesión la maneja el Hub Matrix.
Este router sólo expone endpoints informativos sobre la sesión activa.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import CurrentUser, get_current_user
from app.db.session import get_db

router = APIRouter(prefix="/auth", tags=["Sesión SSO"])


@router.get("/me", summary="Datos de la sesión SSO activa")
def me(
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    """
    Devuelve información del usuario autenticado mediante SSO con el Hub.
    Útil para que el frontend Next.js sepa qué empresa/tenant está activo.
    """
    return {
        "user_id":    current_user.user_email,
        "empresa_id": current_user.empresa_id,
        "username":   current_user.username,
        "role":       current_user.role,
    }


@router.get("/check", summary="Verificación rápida de autenticación SSO")
def check(current_user: CurrentUser = Depends(get_current_user)) -> dict:
    """
    Endpoint liviano para que el frontend verifique si la cookie del Hub es válida.
    Devuelve 200 si está autenticado, 401 si no.
    """
    return {"authenticated": True, "empresa_id": current_user.empresa_id}
