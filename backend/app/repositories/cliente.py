"""Repositorio para Cliente."""
from sqlalchemy.orm import Session

from app.models.cliente import Cliente
from app.repositories.base import BaseRepository


class ClienteRepository(BaseRepository[Cliente]):
    def __init__(self):
        super().__init__(Cliente)

    def get_by_email(self, db: Session, *, email: str, empresa_id: int) -> Cliente | None:
        """Busca un cliente por email dentro de un tenant específico."""
        return (
            db.query(Cliente)
            .filter(Cliente.email == email, Cliente.empresa_id == empresa_id)
            .first()
        )


cliente_repository = ClienteRepository()
