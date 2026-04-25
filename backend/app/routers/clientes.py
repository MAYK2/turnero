"""Router para gestión de Clientes — SSO Multi-tenant."""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import CurrentUser, get_current_user
from app.db.session import get_db
from app.schemas.cliente import ClienteCreate, ClienteResponse, ClienteUpdate
from app.services.cliente import cliente_service

router = APIRouter(prefix="/clientes", tags=["Clientes"])


@router.post("/", response_model=ClienteResponse, status_code=status.HTTP_201_CREATED)
def crear(
    data: ClienteCreate,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return cliente_service.crear(db, empresa_id=current_user.empresa_id, data=data)


@router.get("/", response_model=list[ClienteResponse])
def listar(
    skip: int = 0,
    limit: int = 100,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return cliente_service.listar(db, empresa_id=current_user.empresa_id, skip=skip, limit=limit)


@router.get("/{id}", response_model=ClienteResponse)
def obtener(
    id: int,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return cliente_service.obtener(db, id=id, empresa_id=current_user.empresa_id)


@router.patch("/{id}", response_model=ClienteResponse)
def actualizar(
    id: int,
    data: ClienteUpdate,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Actualización parcial (PATCH)."""
    return cliente_service.actualizar(db, id=id, empresa_id=current_user.empresa_id, data=data)


@router.delete("/{id}", response_model=ClienteResponse)
def eliminar(
    id: int,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return cliente_service.eliminar(db, id=id, empresa_id=current_user.empresa_id)
