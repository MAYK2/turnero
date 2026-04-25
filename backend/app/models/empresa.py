"""
Modelo SQLAlchemy: Empresa (Tenant raíz del sistema multi-tenant).

Cada empresa representa un tenant aislado. Todos los demás modelos
operativos (Profesional, Cliente, Turno) apuntan a esta entidad
mediante la clave foránea `empresa_id`.
"""
from datetime import datetime
from sqlalchemy import Boolean, DateTime, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Empresa(Base):
    __tablename__ = "empresa"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)
    nombre: Mapped[str] = mapped_column(String(150), nullable=False)
    email: Mapped[str] = mapped_column(String(254), unique=True, nullable=False, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    telefono: Mapped[str | None] = mapped_column(String(30), nullable=True)
    direccion: Mapped[str | None] = mapped_column(String(255), nullable=True)
    plan: Mapped[str] = mapped_column(String(50), nullable=False, default="free")  # free | pro | enterprise
    activo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.now(), onupdate=func.now()
    )

    # ── Relaciones ────────────────────────────────────────────────────────
    profesionales: Mapped[list["Profesional"]] = relationship(
        "Profesional", back_populates="empresa", cascade="all, delete-orphan"
    )
    clientes: Mapped[list["Cliente"]] = relationship(
        "Cliente", back_populates="empresa", cascade="all, delete-orphan"
    )
    servicios: Mapped[list["Servicio"]] = relationship(
        "Servicio", back_populates="empresa", cascade="all, delete-orphan"
    )
    turnos: Mapped[list["Turno"]] = relationship(
        "Turno", back_populates="empresa", cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        return f"<Empresa id={self.id} nombre={self.nombre!r}>"
