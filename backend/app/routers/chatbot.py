from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from datetime import datetime, timedelta, date

from app.db.session import get_db
from app.models.profesional import Profesional
from app.models.servicio import Servicio
from app.models.turno import Turno, EstadoTurno
from app.models.cliente import Cliente
from pydantic import BaseModel

router = APIRouter(prefix="/public/chatbot", tags=["Chatbot Web"])

# SCHEMAS
class ProfesionalPublic(BaseModel):
    id: int
    nombre: str
    apellido: str
    especialidad: str | None

class ServicioPublic(BaseModel):
    id: int
    nombre: str
    precio: float
    duracion_minutos: int

class ChatbotTurnoCreate(BaseModel):
    nombre_cliente: str
    apellido_cliente: str
    profesional_id: int
    servicio_id: int
    fecha_hora: datetime

class TurnoPublicResponse(BaseModel):
    id: int
    fecha_inicio: datetime
    fecha_fin: datetime
    estado: str

# ENDPOINTS
@router.get("/{empresa_id}/peluqueros", response_model=list[ProfesionalPublic])
def list_peluqueros(empresa_id: int, db: Session = Depends(get_db)):
    stmt = select(Profesional).where(Profesional.empresa_id == empresa_id, Profesional.activo == True)
    return db.scalars(stmt).all()

@router.get("/{empresa_id}/servicios", response_model=list[ServicioPublic])
def list_servicios(empresa_id: int, db: Session = Depends(get_db)):
    stmt = select(Servicio).where(Servicio.empresa_id == empresa_id, Servicio.activo == True)
    return db.scalars(stmt).all()

@router.get("/{empresa_id}/disponibilidad")
def get_disponibilidad(empresa_id: int, profesional_id: int, servicio_id: int, fecha: date, db: Session = Depends(get_db)):
    servicio = db.scalar(select(Servicio).where(Servicio.id == servicio_id, Servicio.empresa_id == empresa_id))
    if not servicio:
        raise HTTPException(status_code=404, detail="Servicio no encontrado")
    
    duracion = servicio.duracion_minutos
    
    # Horario laboral: 09:00 a 18:00
    apertura = datetime.combine(fecha, datetime.strptime("09:00", "%H:%M").time())
    cierre = datetime.combine(fecha, datetime.strptime("20:00", "%H:%M").time())
    
    turnos = db.scalars(
        select(Turno)
        .where(
            Turno.profesional_id == profesional_id,
            Turno.empresa_id == empresa_id,
            Turno.estado != EstadoTurno.CANCELADO,
            Turno.fecha_inicio >= apertura,
            Turno.fecha_inicio < cierre
        )
    ).all()
    
    disponibles = []
    hora_actual = apertura
    while hora_actual + timedelta(minutes=duracion) <= cierre:
        fin_propuesto = hora_actual + timedelta(minutes=duracion)
        solapado = False
        for t in turnos:
            if max(hora_actual, t.fecha_inicio) < min(fin_propuesto, t.fecha_fin):
                solapado = True
                break
        if not solapado:
            disponibles.append(hora_actual.strftime("%H:%M"))
        hora_actual += timedelta(minutes=30)  # Intervalos de 30 minutos
        
    return {"fecha": fecha, "horarios": disponibles}

@router.post("/{empresa_id}/turnos", response_model=TurnoPublicResponse)
def create_turno(empresa_id: int, data: ChatbotTurnoCreate, db: Session = Depends(get_db)):
    servicio = db.scalar(select(Servicio).where(Servicio.id == data.servicio_id, Servicio.empresa_id == empresa_id))
    if not servicio:
        raise HTTPException(status_code=404, detail="Servicio no encontrado")
        
    cliente = db.scalar(select(Cliente).where(Cliente.nombre == data.nombre_cliente, Cliente.apellido == data.apellido_cliente, Cliente.empresa_id == empresa_id))
    if not cliente:
        cliente = Cliente(
            empresa_id=empresa_id,
            nombre=data.nombre_cliente,
            apellido=data.apellido_cliente,
            email=f"cliente_{int(datetime.now().timestamp())}@temp.com",
            activo=True
        )
        db.add(cliente)
        db.commit()
        db.refresh(cliente)
        
    fecha_fin = data.fecha_hora + timedelta(minutes=servicio.duracion_minutos)
    
    solapado = db.scalar(
        select(Turno)
        .where(
            Turno.profesional_id == data.profesional_id,
            Turno.empresa_id == empresa_id,
            Turno.estado != EstadoTurno.CANCELADO,
            Turno.fecha_inicio < fecha_fin,
            Turno.fecha_fin > data.fecha_hora
        )
    )
    if solapado:
        raise HTTPException(status_code=409, detail="El horario ya está ocupado")
        
    un_turno = Turno(
        empresa_id=empresa_id,
        profesional_id=data.profesional_id,
        cliente_id=cliente.id,
        fecha_inicio=data.fecha_hora,
        fecha_fin=fecha_fin,
        servicio=servicio.nombre,
        estado=EstadoTurno.PENDIENTE
    )
    db.add(un_turno)
    db.commit()
    db.refresh(un_turno)
    
    return un_turno
