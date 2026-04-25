from sqlalchemy import Boolean, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Servicio(Base):
    """
    Modelo SQLAlchemy: Servicio (multi-tenant via empresa_id).
    
    Representa un servicio ofrecido por la empresa (ej. 'Corte y Barba').
    Por solicitud del usuario, no se incluye duración temporal por ahora.
    """
    __tablename__ = "servicio"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)

    # Aislamiento multi-tenant
    empresa_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("empresa.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Datos del servicio
    nombre: Mapped[str] = mapped_column(String(100), nullable=False)
    descripcion: Mapped[str | None] = mapped_column(Text, nullable=True)
    precio: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    duracion_minutos: Mapped[int] = mapped_column(Integer, nullable=False, default=30)
    activo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    # Relaciones
    empresa: Mapped["Empresa"] = relationship("Empresa", back_populates="servicios")

    def __repr__(self) -> str:
        return f"<Servicio id={self.id} empresa_id={self.empresa_id} nombre={self.nombre!r} precio={self.precio}>"
