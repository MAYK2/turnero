"""
Schemas Pydantic para Cliente.
Soporta operaciones PATCH usando exclude_unset=True.
"""
from datetime import datetime
from pydantic import BaseModel, EmailStr


class ClienteBase(BaseModel):
    nombre: str
    apellido: str
    email: EmailStr
    telefono: str | None = None
    notas: str | None = None


class ClienteCreate(ClienteBase):
    pass


class ClienteUpdate(BaseModel):
    """Schema para PATCH — todos los campos son opcionales."""
    nombre: str | None = None
    apellido: str | None = None
    email: EmailStr | None = None
    telefono: str | None = None
    notas: str | None = None
    activo: bool | None = None


class ClienteResponse(ClienteBase):
    id: int
    empresa_id: int
    activo: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
