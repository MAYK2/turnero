"""
Servicio para Turnos.
La lógica anti-doble-booking está delegada al TurnoRepository mediante
bloqueo pesimista (SELECT FOR UPDATE). Este servicio orquesta las
validaciones de negocio adicionales.
"""
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.turno import Turno
from app.repositories.turno import turno_repository
from app.repositories.profesional import profesional_repository
from app.repositories.cliente import cliente_repository
from app.schemas.turno import TurnoCreate, TurnoUpdate


class TurnoService:

    def crear(self, db: Session, *, empresa_id: int, data: TurnoCreate) -> Turno:
        """
        Reserva un turno con protección anti-doble-booking (via repositorio).
        
        Validaciones previas:
          - El profesional existe y pertenece a la empresa.
          - El cliente existe y pertenece a la empresa.
        """
        # Validar profesional (aislamiento multi-tenant)
        profesional = profesional_repository.get(
            db, id=data.profesional_id, empresa_id=empresa_id
        )
        if not profesional or not profesional.activo:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Profesional no encontrado o inactivo en esta empresa.",
            )

        # Validar cliente (aislamiento multi-tenant)
        cliente = cliente_repository.get(
            db, id=data.cliente_id, empresa_id=empresa_id
        )
        if not cliente or not cliente.activo:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Cliente no encontrado o inactivo en esta empresa.",
            )

        obj_data = data.model_dump()
        obj_data["empresa_id"] = empresa_id

        try:
            return turno_repository.create(db, obj_in=obj_data)
        except ValueError as e:
            # El repositorio lanza ValueError si hay solapamiento (double booking)
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=str(e),
            )

    def obtener(self, db: Session, *, id: int, empresa_id: int) -> Turno:
        obj = turno_repository.get(db, id=id, empresa_id=empresa_id)
        if not obj:
            raise HTTPException(status_code=404, detail="Turno no encontrado.")
        return obj

    def listar(self, db: Session, *, empresa_id: int, skip: int = 0, limit: int = 100) -> list[Turno]:
        return turno_repository.get_multi(db, empresa_id=empresa_id, skip=skip, limit=limit)

    def actualizar(self, db: Session, *, id: int, empresa_id: int, data: TurnoUpdate) -> Turno:
        obj = self.obtener(db, id=id, empresa_id=empresa_id)
        update_data = data.model_dump(exclude_unset=True)  # PATCH

        try:
            return turno_repository.update(db, db_obj=obj, update_data=update_data)
        except ValueError as e:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=str(e),
            )

    def cancelar(self, db: Session, *, id: int, empresa_id: int) -> Turno:
        """Cancela un turno (cambia estado a CANCELADO)."""
        from app.models.turno import EstadoTurno
        from app.schemas.turno import TurnoUpdate
        return self.actualizar(
            db, id=id, empresa_id=empresa_id,
            data=TurnoUpdate(estado=EstadoTurno.CANCELADO),
        )


turno_service = TurnoService()
