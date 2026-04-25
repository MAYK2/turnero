from pydantic import BaseModel, ConfigDict, Field


class ServicioBase(BaseModel):
    nombre: str = Field(..., max_length=100, description="Nombre del servicio")
    descripcion: str | None = Field(None, description="Descripción opcional")
    precio: float = Field(default=0.0, ge=0.0, description="Precio del servicio")
    duracion_minutos: int = Field(default=30, ge=1, description="Duración aproximada en minutos")
    activo: bool = Field(default=True, description="Estado del servicio")


class ServicioCreate(ServicioBase):
    pass


class ServicioUpdate(BaseModel):
    nombre: str | None = Field(None, max_length=100)
    descripcion: str | None = None
    precio: float | None = Field(None, ge=0.0)
    duracion_minutos: int | None = Field(None, ge=1)
    activo: bool | None = None


class ServicioResponse(ServicioBase):
    id: int
    empresa_id: int

    model_config = ConfigDict(from_attributes=True)
