"""
Servicio para la gestión de Empresas.
La lógica de negocio vive aquí — los Routers SOLO llaman a Servicios,
y los Servicios SOLO llaman a Repositorios (nunca acceden a la DB directamente).
"""
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.empresa import Empresa
from app.repositories.empresa import empresa_repository
from app.schemas.empresa import EmpresaUpdate


class EmpresaService:

    def obtener(self, db: Session, *, empresa_id: int) -> Empresa:
        """Obtiene la info del tenant. Usado para el endpoint /empresas/me."""
        empresa = empresa_repository.get_by_id(db, id=empresa_id)
        if not empresa:
            raise HTTPException(status_code=404, detail="Empresa no encontrada.")
        return empresa

    def actualizar(self, db: Session, *, empresa_id: int, data: EmpresaUpdate) -> Empresa:
        """Actualización parcial de los datos de la empresa."""
        empresa = self.obtener(db, empresa_id=empresa_id)
        update_data = data.model_dump(exclude_unset=True)  # PATCH: solo campos enviados
        return empresa_repository.update(db, db_obj=empresa, update_data=update_data)


empresa_service = EmpresaService()
