"""Router para gestión de Profesionales — SSO Multi-tenant."""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import CurrentUser, get_current_user
from app.db.session import get_db
from app.schemas.profesional import ProfesionalCreate, ProfesionalResponse, ProfesionalUpdate
from app.services.profesional import profesional_service

router = APIRouter(prefix="/profesionales", tags=["Profesionales"])


@router.post("/", response_model=ProfesionalResponse, status_code=status.HTTP_201_CREATED)
def crear(
    data: ProfesionalCreate,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return profesional_service.crear(db, empresa_id=current_user.empresa_id, data=data)


@router.get("/", response_model=list[ProfesionalResponse])
def listar(
    skip: int = 0,
    limit: int = 100,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return profesional_service.listar(db, empresa_id=current_user.empresa_id, skip=skip, limit=limit)


@router.get("/{id}", response_model=ProfesionalResponse)
def obtener(
    id: int,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return profesional_service.obtener(db, id=id, empresa_id=current_user.empresa_id)


@router.patch("/{id}", response_model=ProfesionalResponse)
def actualizar(
    id: int,
    data: ProfesionalUpdate,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Actualización parcial (PATCH) — solo enviar los campos a modificar."""
    return profesional_service.actualizar(db, id=id, empresa_id=current_user.empresa_id, data=data)


@router.delete("/{id}", response_model=ProfesionalResponse)
def eliminar(
    id: int,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return profesional_service.eliminar(db, id=id, empresa_id=current_user.empresa_id)
