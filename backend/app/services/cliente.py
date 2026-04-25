"""Servicio para Clientes."""
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.cliente import Cliente
from app.repositories.cliente import cliente_repository
from app.schemas.cliente import ClienteCreate, ClienteUpdate


class ClienteService:

    def crear(self, db: Session, *, empresa_id: int, data: ClienteCreate) -> Cliente:
        obj_data = data.model_dump()
        obj_data["empresa_id"] = empresa_id
        return cliente_repository.create(db, obj_in=obj_data)

    def obtener(self, db: Session, *, id: int, empresa_id: int) -> Cliente:
        obj = cliente_repository.get(db, id=id, empresa_id=empresa_id)
        if not obj:
            raise HTTPException(status_code=404, detail="Cliente no encontrado.")
        return obj

    def listar(self, db: Session, *, empresa_id: int, skip: int = 0, limit: int = 100) -> list[Cliente]:
        return cliente_repository.get_multi(db, empresa_id=empresa_id, skip=skip, limit=limit)

    def actualizar(self, db: Session, *, id: int, empresa_id: int, data: ClienteUpdate) -> Cliente:
        obj = self.obtener(db, id=id, empresa_id=empresa_id)
        update_data = data.model_dump(exclude_unset=True)  # PATCH
        return cliente_repository.update(db, db_obj=obj, update_data=update_data)

    def eliminar(self, db: Session, *, id: int, empresa_id: int) -> Cliente:
        obj = cliente_repository.delete(db, id=id, empresa_id=empresa_id)
        if not obj:
            raise HTTPException(status_code=404, detail="Cliente no encontrado.")
        return obj


cliente_service = ClienteService()
