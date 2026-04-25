"""Paquete de repositorios."""
from app.repositories.empresa import empresa_repository
from app.repositories.profesional import profesional_repository
from app.repositories.cliente import cliente_repository
from app.repositories.turno import turno_repository

__all__ = [
    "empresa_repository",
    "profesional_repository",
    "cliente_repository",
    "turno_repository",
]
