from typing import List

from fastapi import APIRouter, status

from app.core.dependencies import AuthUser, DBSession
from app.schemas.servicio import ServicioCreate, ServicioResponse, ServicioUpdate
from app.services.servicio import servicio_service

router = APIRouter(prefix="/servicios", tags=["servicios"])


@router.get("/", response_model=List[ServicioResponse])
def get_servicios(db: DBSession, user: AuthUser):
    """Obtiene la lista de servicios activos de la empresa actual."""
    return servicio_service.get_servicios(db, user.empresa_id)


@router.get("/{servicio_id}", response_model=ServicioResponse)
def get_servicio(servicio_id: int, db: DBSession, user: AuthUser):
    return servicio_service.get_servicio(db, user.empresa_id, servicio_id)


@router.post("/", response_model=ServicioResponse, status_code=status.HTTP_201_CREATED)
def create_servicio(schema: ServicioCreate, db: DBSession, user: AuthUser):
    # En un sistema real, se debería validar que user.role == 'admin',
    # pero para el prototipo cualquiera del mismo tenant puede crear.
    return servicio_service.create_servicio(db, user.empresa_id, schema)


@router.patch("/{servicio_id}", response_model=ServicioResponse)
def update_servicio(
    servicio_id: int, schema: ServicioUpdate, db: DBSession, user: AuthUser
):
    return servicio_service.update_servicio(db, user.empresa_id, servicio_id, schema)


@router.delete("/{servicio_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_servicio(servicio_id: int, db: DBSession, user: AuthUser):
    servicio_service.delete_servicio(db, user.empresa_id, servicio_id)
