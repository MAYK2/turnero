from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.servicio import Servicio
from app.repositories.base import BaseRepository
from app.schemas.servicio import ServicioCreate, ServicioUpdate


class ServicioRepository(BaseRepository[Servicio]):
    def __init__(self):
        super().__init__(Servicio)

    def get_by_empresa(self, db: Session, empresa_id: int) -> List[Servicio]:
        stmt = select(Servicio).where(Servicio.empresa_id == empresa_id, Servicio.activo == True).order_by(Servicio.nombre)
        return list(db.execute(stmt).scalars().all())

    def get_by_empresa_and_id(
        self, db: Session, empresa_id: int, servicio_id: int
    ) -> Optional[Servicio]:
        stmt = select(Servicio).where(
            Servicio.id == servicio_id, Servicio.empresa_id == empresa_id
        )
        return db.execute(stmt).scalars().first()


servicio = ServicioRepository()
