"""
Repositorio base genérico.
Implementa las operaciones CRUD comunes para todos los modelos.
La lógica de negocio NUNCA debe estar aquí — eso es responsabilidad de la capa Service.
"""
from typing import Any, Generic, Type, TypeVar

from sqlalchemy.orm import Session

from app.db.base import Base

ModelType = TypeVar("ModelType", bound=Base)


class BaseRepository(Generic[ModelType]):
    """
    Repositorio CRUD genérico.

    Subclases deben definir el atributo `model`.
    La capa Service es quien llama a estos métodos — los Routers no deben
    acceder directamente a los repositorios.
    """

    def __init__(self, model: Type[ModelType]):
        self.model = model

    def get(self, db: Session, *, id: int, empresa_id: int) -> ModelType | None:
        """Obtiene un registro por ID, filtrando por empresa_id (aislamiento multi-tenant)."""
        return (
            db.query(self.model)
            .filter(self.model.id == id, self.model.empresa_id == empresa_id)
            .first()
        )

    def get_multi(
        self,
        db: Session,
        *,
        empresa_id: int,
        skip: int = 0,
        limit: int = 100,
    ) -> list[ModelType]:
        """Lista registros paginados filtrando SIEMPRE por empresa_id."""
        return (
            db.query(self.model)
            .filter(self.model.empresa_id == empresa_id)
            .offset(skip)
            .limit(limit)
            .all()
        )

    def create(self, db: Session, *, obj_in: dict[str, Any]) -> ModelType:
        """Crea un nuevo registro."""
        db_obj = self.model(**obj_in)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, *, db_obj: ModelType, update_data: dict[str, Any]) -> ModelType:
        """
        Actualiza un registro existente con los datos provistos.
        Diseñado para usarse con exclude_unset=True (PATCH).
        """
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, *, id: int, empresa_id: int) -> ModelType | None:
        """Elimina un registro filtrando por empresa_id."""
        obj = self.get(db, id=id, empresa_id=empresa_id)
        if obj:
            db.delete(obj)
            db.commit()
        return obj
