"""Paquete de servicios."""
from app.services.empresa import empresa_service
from app.services.profesional import profesional_service
from app.services.cliente import cliente_service
from app.services.turno import turno_service

__all__ = [
    "empresa_service",
    "profesional_service",
    "cliente_service",
    "turno_service",
]
