'use client';

import { useState, useEffect } from 'react';
import { Calendar, Loader2, ChevronRight, User } from 'lucide-react';

interface Profesional {
  id: number;
  nombre: string;
  apellido: string;
  especialidad?: string;
}

interface Turno {
  id: number;
  profesional_id: number;
  cliente_id: number;
  fecha_inicio: string;
  estado: string;
}

interface Cliente {
  id: number;
  nombre: string;
  apellido: string;
}

interface ProfesionalStats extends Profesional {
  turnosHoy: number;
  completadosSemana: number;
  completadosMes: number;
  proximosMes: Turno[];
}

export default function UsuariosPage() {
  const [stats, setStats] = useState<ProfesionalStats[]>([]);
  const [cliMap, setCliMap] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [pRes, tRes, cRes] = await Promise.all([
          fetch('/api/proxy/profesionales/'),
          fetch('/api/proxy/turnos/'),
          fetch('/api/proxy/clientes/'),
        ]);

        if (!pRes.ok) throw new Error(`Error cargando profesionales: ${pRes.status}`);

        const profesionales: Profesional[] = await pRes.json();
        const turnos: Turno[] = tRes.ok ? await tRes.json() : [];
        const clientes: Cliente[] = cRes.ok ? await cRes.json() : [];

        const map: Record<number, string> = {};
        clientes.forEach(c => { map[c.id] = `${c.nombre} ${c.apellido}`; });
        setCliMap(map);

        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfWeek = new Date(today);
        const day = startOfWeek.getDay();
        const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
        startOfWeek.setDate(diff);
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

        const computed = profesionales.map(p => {
          const pTurnos = turnos.filter(t => t.estado.toLowerCase() !== 'cancelado' && t.profesional_id === p.id);

          const turnosHoy = pTurnos.filter(t => {
            const d = new Date(t.fecha_inicio);
            return d >= today && d < new Date(today.getTime() + 86400000);
          }).length;

          const completadosSemana = pTurnos.filter(t => {
            const d = new Date(t.fecha_inicio);
            return d >= startOfWeek && t.estado.toLowerCase() === 'completado';
          }).length;

          const completadosMes = pTurnos.filter(t => {
            const d = new Date(t.fecha_inicio);
            return d >= startOfMonth && t.estado.toLowerCase() === 'completado';
          }).length;

          const proximosMes = pTurnos
            .filter(t => {
              const d = new Date(t.fecha_inicio);
              return d >= now && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && ['pendiente', 'confirmado'].includes(t.estado.toLowerCase());
            })
            .sort((a, b) => new Date(a.fecha_inicio).getTime() - new Date(b.fecha_inicio).getTime());

          return { ...p, turnosHoy, completadosSemana, completadosMes, proximosMes };
        });

        setStats(computed);
      } catch (e: any) {
        console.error(e);
        setError(e.message || 'Error al cargar los datos.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
        <Loader2 size={48} style={{ animation: 'spin 1.5s linear infinite', color: 'var(--accent-tech)' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-panel" style={{ padding: '2rem', color: '#ef4444', textAlign: 'center' }}>
        <p>⚠️ {error}</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--primary-dark)', marginBottom: '0.5rem' }}>
          Estadísticas y Personal
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Métricas de rendimiento de todos los peluqueros.</p>
      </div>

      {stats.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <User size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
          <p>No hay profesionales registrados aún.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {stats.map(p => (
            <div key={p.id} className="glass-panel" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1.5rem' }}>
                <div style={{
                  width: '60px', height: '60px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--accent-tech), #0891B2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.5rem'
                }}>
                  {p.nombre.charAt(0)}
                </div>
                <div>
                  <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{p.nombre} {p.apellido}</h2>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{p.especialidad || 'Peluquero General'}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div style={{ background: 'rgba(0,0,0,0.15)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.02)' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Calendar size={16} /> Turnos Hoy
                  </div>
                  <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--accent-tech)' }}>{p.turnosHoy}</div>
                </div>
                <div style={{ background: 'rgba(0,0,0,0.15)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.02)' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Calendar size={16} /> Semanal
                  </div>
                  <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#10B981' }}>{p.completadosSemana}</div>
                </div>
                <div style={{ background: 'rgba(0,0,0,0.15)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.02)' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Calendar size={16} /> Mensual
                  </div>
                  <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#8B5CF6' }}>{p.completadosMes}</div>
                </div>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.4)', borderRadius: '12px', overflow: 'hidden' }}>
                <h3 style={{ padding: '1.25rem', margin: 0, borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '1.1rem', background: 'rgba(255,255,255,0.02)' }}>
                  Próximos Turnos (Este Mes)
                </h3>
                {p.proximosMes.length === 0 ? (
                  <div style={{ padding: '1.5rem', color: 'var(--text-muted)', textAlign: 'center' }}>No hay turnos futuros programados para este mes.</div>
                ) : (
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    {p.proximosMes.slice(0, 5).map(turno => {
                      const dateObj = new Date(turno.fecha_inicio);
                      const fecha = dateObj.toLocaleDateString('es-ES', { weekday: 'short', day: '2-digit', month: 'short' });
                      const hora = dateObj.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
                      return (
                        <li key={turno.id} style={{ padding: '1.25rem', borderBottom: '1px solid rgba(255,255,255,0.03)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>{fecha} - {hora}</div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{cliMap[turno.cliente_id] || 'Cliente'}</div>
                          </div>
                          <ChevronRight size={18} style={{ color: 'var(--text-muted)' }} />
                        </li>
                      );
                    })}
                    {p.proximosMes.length > 5 && (
                      <li style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.01)', fontSize: '0.9rem' }}>
                        Y {p.proximosMes.length - 5} turnos más...
                      </li>
                    )}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
