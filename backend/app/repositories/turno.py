"""
Repositorio para Turno.

CONCURRENCIA / ANTI-DOUBLE-BOOKING:
  El método `create()` sobrescribe al genérico para implementar un bloqueo
  pesimista a nivel de base de datos. El flujo es:

  1. Se abre una transacción explícita.
  2. Se consultan los turnos del profesional en el mismo rango horario
     usando SELECT ... FOR UPDATE (`.with_for_update()`). Esto bloquea
     las filas en la BD, impidiendo que otra transacción concurrente
     pueda leer o modificar esos turnos hasta que se haga COMMIT o ROLLBACK.
  3. Si hay colisión → se lanza ValueError (la transacción se revierte).
  4. Si no hay colisión → se inserta el turno nuevo y se hace COMMIT.

  Este patrón es ACID-compliant y previene eficazmente el "double booking"
  incluso con múltiples requests simultáneos al mismo profesional.
"""
from datetime import datetime

from sqlalchemy.orm import Session

from app.models.turno import Turno, EstadoTurno
from app.repositories.base import BaseRepository


class TurnoRepository(BaseRepository[Turno]):
    def __init__(self):
        super().__init__(Turno)

    def get_por_profesional(
        self,
        db: Session,
        *,
        profesional_id: int,
        empresa_id: int,
        fecha_inicio: datetime | None = None,
        fecha_fin: datetime | None = None,
    ) -> list[Turno]:
        """Lista turnos de un profesional, opcionalmente filtrados por rango de fechas."""
        query = db.query(Turno).filter(
            Turno.profesional_id == profesional_id,
            Turno.empresa_id == empresa_id,
        )
        if fecha_inicio:
            query = query.filter(Turno.fecha_fin > fecha_inicio)
        if fecha_fin:
            query = query.filter(Turno.fecha_inicio < fecha_fin)
        return query.order_by(Turno.fecha_inicio).all()

    def _verificar_solapamiento(
        self,
        db: Session,
        *,
        profesional_id: int,
        empresa_id: int,
        fecha_inicio: datetime,
        fecha_fin: datetime,
        exclude_turno_id: int | None = None,
    ) -> bool:
        """
        Verifica si existe un turno solapado usando SELECT FOR UPDATE.
        
        La condición de solapamiento (A, B se superponen) es:
            A.inicio < B.fin  AND  A.fin > B.inicio
        
        Omite los estados CANCELADO y COMPLETADO.
        Usa `.with_for_update()` para bloqueo pesimista.
        """
        query = (
            db.query(Turno)
            .filter(
                Turno.profesional_id == profesional_id,
                Turno.empresa_id == empresa_id,
                Turno.estado.in_([EstadoTurno.PENDIENTE, EstadoTurno.CONFIRMADO]),
                Turno.fecha_inicio < fecha_fin,
                Turno.fecha_fin > fecha_inicio,
            )
            .with_for_update()  # 🔒 BLOQUEO PESIMISTA — previene double booking
        )

        if exclude_turno_id:
            query = query.filter(Turno.id != exclude_turno_id)

        return query.first() is not None

    def create(self, db: Session, *, obj_in: dict) -> Turno:
        """
        Crea un turno con protección anti-doble-booking.

        TRANSACCIÓN EXPLÍCITA:
          - Adquiere bloqueo pesimista sobre turnos solapados.
          - Si hay colisión → ValueError (rollback automático).
          - Si no → inserta y hace commit.
        """
        solapado = self._verificar_solapamiento(
            db,
            profesional_id=obj_in["profesional_id"],
            empresa_id=obj_in["empresa_id"],
            fecha_inicio=obj_in["fecha_inicio"],
            fecha_fin=obj_in["fecha_fin"],
        )

        if solapado:
            db.rollback()
            raise ValueError(
                "El profesional ya tiene un turno reservado en ese horario. "
                "Por favor, elige otro horario."
            )

        db_obj = Turno(**obj_in)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, *, db_obj: Turno, update_data: dict) -> Turno:
        """
        Actualiza un turno con verificación de solapamiento si se cambia el horario.
        """
        new_inicio = update_data.get("fecha_inicio", db_obj.fecha_inicio)
        new_fin = update_data.get("fecha_fin", db_obj.fecha_fin)

        # Solo verifica solapamiento si se está cambiando el horario
        if "fecha_inicio" in update_data or "fecha_fin" in update_data:
            solapado = self._verificar_solapamiento(
                db,
                profesional_id=db_obj.profesional_id,
                empresa_id=db_obj.empresa_id,
                fecha_inicio=new_inicio,
                fecha_fin=new_fin,
                exclude_turno_id=db_obj.id,  # Excluir al propio turno
            )
            if solapado:
                db.rollback()
                raise ValueError(
                    "El profesional ya tiene un turno reservado en ese horario."
                )

        for field, value in update_data.items():
            setattr(db_obj, field, value)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj


turno_repository = TurnoRepository()
