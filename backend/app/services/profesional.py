"""Servicio para Profesionales."""
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.profesional import Profesional
from app.repositories.profesional import profesional_repository
from app.schemas.profesional import ProfesionalCreate, ProfesionalUpdate


class ProfesionalService:

    def crear(self, db: Session, *, empresa_id: int, data: ProfesionalCreate) -> Profesional:
        obj_data = data.model_dump()
        obj_data["empresa_id"] = empresa_id
        return profesional_repository.create(db, obj_in=obj_data)

    def obtener(self, db: Session, *, id: int, empresa_id: int) -> Profesional:
        obj = profesional_repository.get(db, id=id, empresa_id=empresa_id)
        if not obj:
            raise HTTPException(status_code=404, detail="Profesional no encontrado.")
        return obj

    def listar(self, db: Session, *, empresa_id: int, skip: int = 0, limit: int = 100) -> list[Profesional]:
        return profesional_repository.get_multi(db, empresa_id=empresa_id, skip=skip, limit=limit)

    def actualizar(self, db: Session, *, id: int, empresa_id: int, data: ProfesionalUpdate) -> Profesional:
        obj = self.obtener(db, id=id, empresa_id=empresa_id)
        update_data = data.model_dump(exclude_unset=True)  # PATCH
        return profesional_repository.update(db, db_obj=obj, update_data=update_data)

    def eliminar(self, db: Session, *, id: int, empresa_id: int) -> Profesional:
        obj = profesional_repository.delete(db, id=id, empresa_id=empresa_id)
        if not obj:
            raise HTTPException(status_code=404, detail="Profesional no encontrado.")
        return obj


profesional_service = ProfesionalService()
