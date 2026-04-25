"""
Modelo SQLAlchemy: Turno (multi-tenant via empresa_id).

Representa una reserva/cita entre un profesional y un cliente.

CONCURRENCIA / ACID:
  El bloqueo pesimista para prevenir doble booking se implementa en la
  capa de Repositorio (turno.py) usando .with_for_update(), NO aquí
  en el modelo. El modelo solo define la estructura de datos.

Estados posibles del turno:
  - pendiente: Reservado pero no confirmado
  - confirmado: Confirmado por el profesional/empresa
  - cancelado: Cancelado por el cliente o la empresa
  - completado: El servicio fue realizado
"""
import enum
from datetime import datetime
from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class EstadoTurno(str, enum.Enum):
    PENDIENTE = "pendiente"
    CONFIRMADO = "confirmado"
    CANCELADO = "cancelado"
    COMPLETADO = "completado"


class Turno(Base):
    __tablename__ = "turno"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)

    # ── Clave de aislamiento multi-tenant ────────────────────────────────
    empresa_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("empresa.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # ── Claves foráneas operativas ────────────────────────────────────────
    profesional_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("profesional.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    cliente_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("cliente.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # ── Datos del turno ───────────────────────────────────────────────────
    fecha_inicio: Mapped[datetime] = mapped_column(DateTime, nullable=False, index=True)
    fecha_fin: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    servicio: Mapped[str] = mapped_column(String(200), nullable=False)
    estado: Mapped[EstadoTurno] = mapped_column(
        Enum(EstadoTurno),
        nullable=False,
        default=EstadoTurno.PENDIENTE,
        index=True,
    )
    notas: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.now(), onupdate=func.now()
    )

    # ── Relaciones ────────────────────────────────────────────────────────
    empresa: Mapped["Empresa"] = relationship("Empresa", back_populates="turnos")
    profesional: Mapped["Profesional"] = relationship("Profesional", back_populates="turnos")
    cliente: Mapped["Cliente"] = relationship("Cliente", back_populates="turnos")

    def __repr__(self) -> str:
        return (
            f"<Turno id={self.id} empresa_id={self.empresa_id} "
            f"profesional_id={self.profesional_id} inicio={self.fecha_inicio!r}>"
        )
