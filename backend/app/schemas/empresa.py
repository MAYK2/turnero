"""
Schemas Pydantic para Empresa.
Soporta operaciones PATCH usando exclude_unset=True.
"""
from datetime import datetime
from pydantic import BaseModel, EmailStr


class EmpresaBase(BaseModel):
    nombre: str
    email: EmailStr
    telefono: str | None = None
    direccion: str | None = None
    plan: str = "free"


class EmpresaCreate(EmpresaBase):
    """Schema de creación — requiere password."""
    password: str


class EmpresaUpdate(BaseModel):
    """Schema para PATCH — todos los campos son opcionales."""
    nombre: str | None = None
    telefono: str | None = None
    direccion: str | None = None
    plan: str | None = None
    activo: bool | None = None


class EmpresaResponse(EmpresaBase):
    """Schema de respuesta — no expone la contraseña."""
    id: int
    activo: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
