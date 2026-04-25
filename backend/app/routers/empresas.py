"""Router para gestión de Empresas — SSO Multi-tenant."""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import CurrentUser, get_current_user
from app.db.session import get_db
from app.schemas.empresa import EmpresaResponse, EmpresaUpdate
from app.services.empresa import empresa_service

router = APIRouter(prefix="/empresas", tags=["Empresas"])


@router.get("/me", response_model=EmpresaResponse)
def obtener_mi_empresa(
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Devuelve los datos del tenant activo.
    El empresa_id se extrae del JWT del Hub — no se acepta como parámetro de URL.
    """
    return empresa_service.obtener(db, empresa_id=current_user.empresa_id)


@router.patch("/me", response_model=EmpresaResponse)
def actualizar_mi_empresa(
    data: EmpresaUpdate,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Actualiza parcialmente los datos del tenant activo (PATCH — solo campos enviados)."""
    return empresa_service.actualizar(
        db, empresa_id=current_user.empresa_id, data=data
    )
