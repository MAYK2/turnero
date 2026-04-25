"""Router para gestión de Turnos — SSO Multi-tenant, anti-double-booking."""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import CurrentUser, get_current_user
from app.db.session import get_db
from app.schemas.turno import TurnoCreate, TurnoResponse, TurnoUpdate
from app.services.turno import turno_service

router = APIRouter(prefix="/turnos", tags=["Turnos"])


@router.post(
    "/",
    response_model=TurnoResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Reservar turno",
    description=(
        "Crea un nuevo turno. Protección anti-doble-booking mediante bloqueo "
        "pesimista (SELECT FOR UPDATE). Si el profesional ya tiene un turno en "
        "ese horario, devuelve HTTP 409 Conflict."
    ),
)
def crear_turno(
    data: TurnoCreate,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return turno_service.crear(db, empresa_id=current_user.empresa_id, data=data)


@router.get("/", response_model=list[TurnoResponse])
def listar_turnos(
    skip: int = 0,
    limit: int = 100,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return turno_service.listar(db, empresa_id=current_user.empresa_id, skip=skip, limit=limit)


@router.get("/{id}", response_model=TurnoResponse)
def obtener_turno(
    id: int,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return turno_service.obtener(db, id=id, empresa_id=current_user.empresa_id)


@router.patch("/{id}", response_model=TurnoResponse)
def actualizar_turno(
    id: int,
    data: TurnoUpdate,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Actualización parcial del turno (PATCH).
    Si se modifica el horario, verifica nuevamente por doble reserva.
    """
    return turno_service.actualizar(db, id=id, empresa_id=current_user.empresa_id, data=data)


@router.post("/{id}/cancelar", response_model=TurnoResponse)
def cancelar_turno(
    id: int,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Cancela un turno existente."""
    return turno_service.cancelar(db, id=id, empresa_id=current_user.empresa_id)
