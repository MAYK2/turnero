from typing import List

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.servicio import Servicio
from app.repositories.servicio import servicio as servicio_repo
from app.schemas.servicio import ServicioCreate, ServicioUpdate


class ServicioService:
    def get_servicios(self, db: Session, empresa_id: int) -> List[Servicio]:
        return servicio_repo.get_by_empresa(db, empresa_id)

    def get_servicio(self, db: Session, empresa_id: int, servicio_id: int) -> Servicio:
        db_obj = servicio_repo.get_by_empresa_and_id(db, empresa_id, servicio_id)
        if not db_obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Servicio no encontrado",
            )
        return db_obj

    def create_servicio(
        self, db: Session, empresa_id: int, schema: ServicioCreate
    ) -> Servicio:
        data = schema.model_dump()
        data["empresa_id"] = empresa_id
        return servicio_repo.create(db, obj_in=data)

    def update_servicio(
        self, db: Session, empresa_id: int, servicio_id: int, schema: ServicioUpdate
    ) -> Servicio:
        db_obj = self.get_servicio(db, empresa_id, servicio_id)
        return servicio_repo.update(db, db_obj=db_obj, update_data=schema.model_dump(exclude_unset=True))

    def delete_servicio(self, db: Session, empresa_id: int, servicio_id: int) -> None:
        db_obj = self.get_servicio(db, empresa_id, servicio_id)
        # Logical delete
        servicio_repo.update(db, db_obj=db_obj, update_data={"activo": False})


servicio_service = ServicioService()
