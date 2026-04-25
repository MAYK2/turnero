"""
Schemas Pydantic para Turno.
Soporta operaciones PATCH usando exclude_unset=True.
"""
from datetime import datetime
from pydantic import BaseModel, model_validator

from app.models.turno import EstadoTurno


class TurnoBase(BaseModel):
    profesional_id: int
    cliente_id: int
    fecha_inicio: datetime
    fecha_fin: datetime
    servicio: str
    notas: str | None = None

    @model_validator(mode="after")
    def validate_fechas(self) -> "TurnoBase":
        if self.fecha_inicio is not None and self.fecha_fin is not None:
            if self.fecha_fin <= self.fecha_inicio:
                raise ValueError("fecha_fin debe ser posterior a fecha_inicio.")
        return self


class TurnoCreate(TurnoBase):
    pass


class TurnoUpdate(BaseModel):
    """Schema para PATCH — todos los campos son opcionales."""
    fecha_inicio: datetime | None = None
    fecha_fin: datetime | None = None
    servicio: str | None = None
    estado: EstadoTurno | None = None
    notas: str | None = None

    @model_validator(mode="after")
    def validate_fechas_si_ambas(self) -> "TurnoUpdate":
        if self.fecha_inicio is not None and self.fecha_fin is not None:
            if self.fecha_fin <= self.fecha_inicio:
                raise ValueError("fecha_fin debe ser posterior a fecha_inicio.")
        return self


class TurnoResponse(TurnoBase):
    id: int
    empresa_id: int
    estado: EstadoTurno
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


