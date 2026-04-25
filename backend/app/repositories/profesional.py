"""Repositorio para Profesional."""
from sqlalchemy.orm import Session

from app.models.profesional import Profesional
from app.repositories.base import BaseRepository


class ProfesionalRepository(BaseRepository[Profesional]):
    def __init__(self):
        super().__init__(Profesional)

    def get_activos(self, db: Session, *, empresa_id: int) -> list[Profesional]:
        """Lista solo los profesionales activos de una empresa."""
        return (
            db.query(Profesional)
            .filter(Profesional.empresa_id == empresa_id, Profesional.activo == True)
            .all()
        )


profesional_repository = ProfesionalRepository()
