"""
Modelo SQLAlchemy: Profesional (multi-tenant via empresa_id).

Representa a los empleados/profesionales de una empresa que ofrecen
servicios y son asignados a los turnos.
"""
from datetime import datetime
from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Profesional(Base):
    __tablename__ = "profesional"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)

    # ── Clave de aislamiento multi-tenant ────────────────────────────────
    empresa_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("empresa.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    nombre: Mapped[str] = mapped_column(String(100), nullable=False)
    apellido: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(String(254), nullable=False, index=True)
    telefono: Mapped[str | None] = mapped_column(String(30), nullable=True)
    especialidad: Mapped[str | None] = mapped_column(String(150), nullable=True)
    activo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.now(), onupdate=func.now()
    )

    # ── Relaciones ────────────────────────────────────────────────────────
    empresa: Mapped["Empresa"] = relationship("Empresa", back_populates="profesionales")
    turnos: Mapped[list["Turno"]] = relationship(
        "Turno", back_populates="profesional", cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        return f"<Profesional id={self.id} nombre={self.nombre!r} empresa_id={self.empresa_id}>"
