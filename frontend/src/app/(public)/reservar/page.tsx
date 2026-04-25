'use client';

import { useState, useEffect } from 'react';
import {
  Calendar, Clock, User, Scissors, CheckCircle,
  ArrowLeft, ArrowRight, Loader2, Sparkles,
  MapPin, Phone, Mail, Award
} from 'lucide-react';

interface Servicio {
  id: number;
  nombre: string;
  precio: number;
  duracion_minutos: number;
}

interface Peluquero {
  id: number;
  nombre: string;
  apellido: string;
  especialidad?: string;
}

const EMPRESA_ID = 3;

export default function BookingWizard() {
  const [step, setStep] = useState(1);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [peluqueros, setPeluqueros] = useState<Peluquero[]>([]);
  const [fechas, setFechas] = useState<{ dateStr: string, displayStr: string, dayName: string, dayNum: string }[]>([]);
  const [horarios, setHorarios] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadingHorarios, setLoadingHorarios] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const [formData, setFormData] = useState({ nombre: '', apellido: '', email: '', telefono: '' });
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const dates = [];
    for (let i = 0; i < 14; i++) { // Show 2 weeks
      const d = new Date();
      d.setDate(d.getDate() + i);
      const dateStr = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const dayName = d.toLocaleDateString('es-ES', { weekday: 'short' });
      const dayNum = d.getDate().toString();
      const displayStr = i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : d.toLocaleDateString('es-ES', { weekday: 'short', month: 'short', day: 'numeric' });
      dates.push({ dateStr, displayStr, dayName, dayNum });
    }
    setFechas(dates);

    Promise.all([
      fetch(`/api/public-proxy/public/chatbot/${EMPRESA_ID}/servicios`).then(res => res.json()),
      fetch(`/api/public-proxy/public/chatbot/${EMPRESA_ID}/peluqueros`).then(res => res.json())
    ]).then(([servs, pelus]) => {
      setServicios(Array.isArray(servs) ? servs : []);
      setPeluqueros(Array.isArray(pelus) ? pelus : []);
      setLoading(false);
    }).catch(e => {
      console.error(e);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (selectedDate && selectedBarber && selectedService) {
      setLoadingHorarios(true);
      fetch(`/api/public-proxy/public/chatbot/${EMPRESA_ID}/disponibilidad?profesional_id=${selectedBarber}&servicio_id=${selectedService}&fecha=${selectedDate}`)
        .then(res => res.json())
        .then(data => {
          setHorarios(data.horarios || []);
          setLoadingHorarios(false);
        }).catch(err => {
          console.error(err);
          setLoadingHorarios(false);
        });
    }
  }, [selectedDate, selectedBarber, selectedService]);

  const nextStep = () => {
    if (step === 1 && !selectedService) return;
    if (step === 2 && selectedBarber === null) return;
    if (step === 3 && (!selectedDate || !selectedTime)) return;
    setStep(s => Math.min(s + 1, 4));
  };
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const isNextDisabled = () => {
    if (step === 1 && !selectedService) return true;
    if (step === 2 && selectedBarber === null) return true;
    if (step === 3 && (!selectedDate || !selectedTime)) return true;
    return false;
  };

  const handleSubmit = async () => {
    if (!formData.nombre || !formData.apellido) {
      alert("Por favor completa tu nombre y apellido");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        nombre_cliente: formData.nombre,
        apellido_cliente: formData.apellido,
        profesional_id: selectedBarber,
        servicio_id: selectedService,
        fecha_hora: `${selectedDate}T${selectedTime}:00`,
        email: formData.email,
        telefono: formData.telefono
      };
      const res = await fetch(`/api/public-proxy/public/chatbot/${EMPRESA_ID}/turnos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSuccess(true);
      } else {
        const err = await res.json();
        alert(err.detail || "Error al crear el turno");
      }
    } catch (e) {
      console.error(e);
      alert("Error de conexión");
    }
    setSubmitting(false);
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center" style={{ width: '100%', flex: 1, minHeight: '100vh', padding: '1rem' }}>
        <div className="glass-panel fade-in" style={{ padding: '3rem', textAlign: 'center', maxWidth: '500px', width: '100%', margin: 'auto' }}>
          <div style={{
            width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem auto'
          }}>
            <CheckCircle size={48} style={{ color: 'var(--btn-industrial)' }} />
          </div>
          <h1 style={{ marginBottom: '1rem', fontSize: '2rem' }}>¡Reserva Confirmada!</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem', fontSize: '1.1rem' }}>
            Tu turno ha sido registrado correctamente. Te hemos enviado un correo con los detalles.
          </p>
          <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '12px', padding: '1.5rem', marginBottom: '2.5rem', textAlign: 'left' }}>
            <div className="flex justify-between mb-2">
              <span className="text-muted">Servicio:</span>
              <span style={{ fontWeight: 600 }}>{servicios.find(s => s.id === selectedService)?.nombre}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-muted">Fecha:</span>
              <span style={{ fontWeight: 600 }}>{selectedDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Hora:</span>
              <span style={{ fontWeight: 600 }}>{selectedTime} HS</span>
            </div>
          </div>
          <button onClick={() => window.location.reload()} className="btn-primary w-full">
            Finalizar
          </button>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center" style={{ width: '100%', flex: 1, minHeight: '100vh' }}>
        <div className="text-center" style={{ margin: 'auto' }}>
          <Loader2 className="text-accent animate-spin" size={48} style={{ margin: '0 auto 1rem auto' }} />
          <p className="text-muted">Cargando servicios...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div style={{ width: '100%', flex: 1, minHeight: '100dvh', padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '900px', display: 'flex', flexDirection: 'column', margin: 'auto' }}>
        
        {/* Header Section */}
        <div style={{ width: '100%', marginBottom: '2rem' }}>
        <div className="flex items-center gap-2 mb-2 justify-center">
          <Sparkles size={18} className="text-accent" />
          <span style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-tech)' }}>
            Reserva Online
          </span>
        </div>
        <h1 className="text-center" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Matrix Hair Studio</h1>
        <p className="text-center text-muted" style={{ fontSize: '1.1rem' }}>Agenda tu próxima experiencia con los mejores profesionales.</p>

        {/* Progress Stepper */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2.5rem', position: 'relative' }}>
          {/* Progress Background Line */}
          <div style={{
            position: 'absolute', top: '20px', left: '0', right: '0', height: '2px',
            background: 'rgba(255,255,255,0.05)', zIndex: 0
          }} />
          {/* Progress Active Line */}
          <div style={{
            position: 'absolute', top: '20px', left: '0', width: `${((step - 1) / 3) * 100}%`, height: '2px',
            background: 'var(--accent-tech)', zIndex: 0, transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: '0 0 10px var(--accent-tech-glow)'
          }} />

          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{
              zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem',
              width: '60px'
            }}>
              <div style={{
                width: '40px', height: '40px', borderRadius: '50%',
                background: i < step ? 'var(--accent-tech)' : i === step ? 'var(--bg-admin)' : 'var(--bg-admin)',
                border: `2px solid ${i <= step ? 'var(--accent-tech)' : 'rgba(255,255,255,0.1)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 'bold', color: i < step ? 'var(--bg-admin)' : i === step ? 'var(--accent-tech)' : 'var(--text-muted)',
                transition: 'all 0.3s',
                boxShadow: i === step ? '0 0 15px var(--accent-tech-glow)' : 'none'
              }}>
                {i < step ? <CheckCircle size={20} /> : i}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Wizard Content */}
      <div className="glass-panel" style={{ width: '100%', padding: '2.5rem', position: 'relative', overflow: 'hidden' }}>

        {/* Step 1: Services */}
        {step === 1 && (
          <div className="fade-in">
            <div className="flex items-center gap-3 mb-8">
              <div style={{ padding: '0.75rem', background: 'rgba(6, 182, 212, 0.1)', borderRadius: '12px' }}>
                <Scissors className="text-accent" size={24} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.5rem' }}>Elegí un Servicio</h2>
                <p className="text-muted">Seleccioná el tratamiento que deseas realizarte.</p>
              </div>
            </div>

            <div style={{ display: 'grid', gap: '1rem' }}>
              {servicios.map(serv => (
                <button
                  key={serv.id}
                  onClick={() => setSelectedService(serv.id)}
                  className={`selection-card ${selectedService === serv.id ? 'selected' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    <div style={{ color: selectedService === serv.id ? 'var(--accent-tech)' : 'var(--text-muted)' }}>
                      <Scissors size={24} />
                    </div>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{serv.nombre}</div>
                      <div className="text-muted" style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Clock size={14} /> {serv.duracion_minutos} min
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '1.25rem', color: selectedService === serv.id ? 'var(--accent-tech)' : 'white' }}>
                      ${serv.precio.toLocaleString('es-ES')}
                    </div>
                  </div>
                </button>
              ))}
              {servicios.length === 0 && <div className="text-center py-8 text-muted">No hay servicios disponibles en este momento.</div>}
            </div>
          </div>
        )}

        {/* Step 2: Professional */}
        {step === 2 && (
          <div className="fade-in">
            <div className="flex items-center gap-3 mb-8">
              <div style={{ padding: '0.75rem', background: 'rgba(6, 182, 212, 0.1)', borderRadius: '12px' }}>
                <User className="text-accent" size={24} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.5rem' }}>Elegí tu Profesional</h2>
                <p className="text-muted">Seleccioná con quién querés atenderte.</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem' }}>
              {peluqueros.map(pel => (
                <button
                  key={pel.id}
                  onClick={() => setSelectedBarber(pel.id)}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem',
                    padding: '2rem 1.5rem', borderRadius: 'var(--radius-lg)',
                    background: selectedBarber === pel.id ? 'rgba(6, 182, 212, 0.1)' : 'rgba(15, 23, 42, 0.5)',
                    border: `1px solid ${selectedBarber === pel.id ? 'var(--accent-tech)' : 'rgba(255,255,255,0.05)'}`,
                    color: 'white', cursor: 'pointer', transition: 'all 0.3s',
                    boxShadow: selectedBarber === pel.id ? '0 10px 25px var(--accent-tech-glow)' : 'none'
                  }}
                  className="hover-scale"
                >
                  <div style={{
                    width: '80px', height: '80px', borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--accent-tech), #0891B2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '2rem', fontWeight: 'bold', position: 'relative'
                  }}>
                    {pel.nombre.charAt(0)}
                    {selectedBarber === pel.id && (
                      <div style={{
                        position: 'absolute', bottom: '-5px', right: '-5px',
                        background: 'var(--btn-industrial)', borderRadius: '50%',
                        padding: '4px', border: '3px solid #1E293B'
                      }}>
                        <CheckCircle size={16} />
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: '600', fontSize: '1.1rem', marginBottom: '0.25rem' }}>{pel.nombre} {pel.apellido}</div>
                    <div className="text-muted" style={{ fontSize: '0.85rem' }}>{pel.especialidad || 'Experto en Estilo'}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Date & Time */}
        {step === 3 && (
          <div className="fade-in">
            <div className="flex items-center gap-3 mb-8">
              <div style={{ padding: '0.75rem', background: 'rgba(6, 182, 212, 0.1)', borderRadius: '12px' }}>
                <Calendar className="text-accent" size={24} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.5rem' }}>Fecha y Hora</h2>
                <p className="text-muted">Buscá el momento que mejor te quede.</p>
              </div>
            </div>

            <div style={{
              display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '1.5rem', marginBottom: '2rem',
              scrollbarWidth: 'none', msOverflowStyle: 'none'
            }}>
              {fechas.map(f => (
                <button
                  key={f.dateStr}
                  onClick={() => { setSelectedDate(f.dateStr); setSelectedTime(null); }}
                  style={{
                    minWidth: '70px', height: '90px', borderRadius: '16px',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    background: selectedDate === f.dateStr ? 'var(--accent-tech)' : 'rgba(255,255,255,0.03)',
                    color: selectedDate === f.dateStr ? '#0F172A' : 'white',
                    border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer', transition: 'all 0.2s', flexShrink: 0
                  }}
                >
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px', opacity: selectedDate === f.dateStr ? 0.8 : 0.5 }}>{f.dayName}</span>
                  <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>{f.dayNum}</span>
                </button>
              ))}
            </div>

            {selectedDate && (
              <div style={{ minHeight: '200px' }}>
                {loadingHorarios ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="text-accent animate-spin mb-3" size={32} />
                    <p className="text-muted">Consultando disponibilidad...</p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.75rem' }}>
                    {horarios.length > 0 ? horarios.map(hora => (
                      <button
                        key={hora}
                        onClick={() => setSelectedTime(hora)}
                        className={`time-slot ${selectedTime === hora ? 'selected' : ''}`}
                      >
                        {hora}
                      </button>
                    )) : (
                      <div className="text-center py-12 text-muted" style={{ gridColumn: '1 / -1', background: 'rgba(255,255,255,0.01)', borderRadius: '12px' }}>
                        No hay turnos disponibles para el día seleccionado.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 4: Final Details */}
        {step === 4 && (
          <div className="fade-in">
            <div className="flex items-center gap-3 mb-8">
              <div style={{ padding: '0.75rem', background: 'rgba(6, 182, 212, 0.1)', borderRadius: '12px' }}>
                <CheckCircle className="text-accent" size={24} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.5rem' }}>Tus Datos</h2>
                <p className="text-muted">Completá la información para finalizar.</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
              <div style={{ display: 'grid', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>Nombre</label>
                  <input type="text" placeholder="Ej: Juan" value={formData.nombre} onChange={e => setFormData({ ...formData, nombre: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>Apellido</label>
                  <input type="text" placeholder="Ej: Pérez" value={formData.apellido} onChange={e => setFormData({ ...formData, apellido: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>WhatsApp</label>
                  <input type="tel" placeholder="+54 9..." value={formData.telefono} onChange={e => setFormData({ ...formData, telefono: e.target.value })} />
                </div>
              </div>

              <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Resumen de Reserva</h3>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <div className="flex justify-between">
                    <span className="text-muted">Servicio:</span>
                    <span style={{ fontWeight: 600 }}>{servicios.find(s => s.id === selectedService)?.nombre}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Especialista:</span>
                    <span style={{ fontWeight: 600 }}>{peluqueros.find(p => p.id === selectedBarber)?.nombre} {peluqueros.find(p => p.id === selectedBarber)?.apellido}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Fecha:</span>
                    <span style={{ fontWeight: 600 }}>{selectedDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Hora:</span>
                    <span style={{ fontWeight: 600 }}>{selectedTime} HS</span>
                  </div>
                  <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.05)', margin: '0.5rem 0' }} />
                  <div className="flex justify-between" style={{ fontSize: '1.25rem' }}>
                    <span>Total:</span>
                    <span style={{ color: 'var(--accent-tech)', fontWeight: 'bold' }}>${servicios.find(s => s.id === selectedService)?.precio.toLocaleString('es-ES')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Navigation Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', width: '100%' }}>
        {step === 1 ? (
          <button
            className="btn-secondary flex items-center gap-2"
            onClick={() => window.location.href = '/'}
            style={{ opacity: 0.7 }}
          >
            <ArrowLeft size={18} /> Volver
          </button>
        ) : (
          <button
            className="btn-secondary flex items-center gap-2"
            onClick={prevStep}
          >
            <ArrowLeft size={18} /> Atrás
          </button>
        )}

        {step < 4 ? (
          <button
            className="btn-primary flex items-center gap-2"
            onClick={nextStep}
            disabled={isNextDisabled()}
            style={{ opacity: isNextDisabled() ? 0.4 : 1, transform: isNextDisabled() ? 'none' : '' }}
          >
            Siguiente <ArrowRight size={18} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="btn-primary flex items-center gap-2"
            style={{
              background: 'linear-gradient(135deg, var(--btn-industrial), #059669)',
              opacity: submitting ? 0.7 : 1,
              padding: '1rem 3rem'
            }}
          >
            {submitting ? <Loader2 size={20} className="animate-spin" /> : <CheckCircle size={20} />}
            Confirmar Reserva
          </button>
        )}
      </div>

      {/* Trust Badges / Footer */}
      <div style={{ marginTop: '2rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '2rem', fontSize: '0.85rem', opacity: 0.5, textAlign: 'center', color: 'var(--text-muted)' }}>
        <div className="flex items-center gap-2"><MapPin size={14} /> Av. Principal 123</div>
        <div className="flex items-center gap-2"><Phone size={14} /> +54 9 11 1234-5678</div>
        <div className="flex items-center gap-2"><Award size={14} /> Calidad Matrix Certificada</div>
      </div>

      </div>
    </div>
  );
}