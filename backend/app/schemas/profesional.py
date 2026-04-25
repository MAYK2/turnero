"""
Schemas Pydantic para Profesional.
Soporta operaciones PATCH usando exclude_unset=True.
"""
from datetime import datetime
from pydantic import BaseModel, EmailStr


class ProfesionalBase(BaseModel):
    nombre: str
    apellido: str
    email: str | None = None
    telefono: str | None = None
    especialidad: str | None = None


class ProfesionalCreate(ProfesionalBase):
    pass


class ProfesionalUpdate(BaseModel):
    """Schema para PATCH — todos los campos son opcionales."""
    nombre: str | None = None
    apellido: str | None = None
    email: EmailStr | None = None
    telefono: str | None = None
    especialidad: str | None = None
    activo: bool | None = None


class ProfesionalResponse(ProfesionalBase):
    id: int
    empresa_id: int
    activo: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
