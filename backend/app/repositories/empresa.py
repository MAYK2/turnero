"""Repositorio para Empresa (tenant)."""
from sqlalchemy.orm import Session

from app.models.empresa import Empresa
from app.repositories.base import BaseRepository


class EmpresaRepository(BaseRepository[Empresa]):
    def __init__(self):
        super().__init__(Empresa)

    def get_by_email(self, db: Session, *, email: str) -> Empresa | None:
        """Busca una empresa por su email (para autenticación)."""
        return db.query(Empresa).filter(Empresa.email == email).first()

    def get_by_id(self, db: Session, *, id: int) -> Empresa | None:
        """Obtiene empresa por ID sin filtrar por empresa_id (la empresa ES el tenant)."""
        return db.query(Empresa).filter(Empresa.id == id).first()


empresa_repository = EmpresaRepository()
