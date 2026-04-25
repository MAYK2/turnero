import Link from 'next/link';
import { CalendarDays, Scissors, Clock, Users } from 'lucide-react';
import { getTurnos } from '@/app/actions/turnos';
import { getProfesionales } from '@/app/actions/profesionales';
import { getClientes } from '@/app/actions/clientes';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const [turnos, profesionales, clientes] = await Promise.all([
    getTurnos(),
    getProfesionales(),
    getClientes()
  ]);

  // Helper mapping
  const profMap: Record<number, string> = {};
  profesionales.forEach((p: any) => { profMap[p.id] = `${p.nombre} ${p.apellido}`; });

  const cliMap: Record<number, string> = {};
  clientes.forEach((c: any) => { cliMap[c.id] = `${c.nombre} ${c.apellido}`; });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const turnosHoy = turnos.filter((t: any) => {
    const d = new Date(t.fecha_inicio);
    return d >= today && d < tomorrow;
  });

  const completados = turnosHoy.filter((t: any) => t.estado.toLowerCase() === 'completado').length;
  const pendientes = turnosHoy.filter((t: any) => ['pendiente', 'confirmado'].includes(t.estado.toLowerCase())).length;

  const proximos = turnos
    .filter((t: any) => new Date(t.fecha_inicio) > new Date() && t.estado.toLowerCase() !== 'cancelado')
    .sort((a: any, b: any) => new Date(a.fecha_inicio).getTime() - new Date(b.fecha_inicio).getTime())
    .slice(0, 5);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--primary-dark)', marginBottom: '0.5rem' }}>
            Resumen del Día
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Bienvenido, esta es la vista de los turnos de hoy.</p>
        </div>
        <Link href="/reservar" target="_blank" className="btn-primary flex items-center gap-2" style={{ textDecoration: 'none' }}>
          <CalendarDays size={18} /> Nuevo Turno (+T)
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent-tech)', padding: '1rem', borderRadius: '12px' }}>
            <CalendarDays size={28} />
          </div>
          <div>
            <h3 style={{ fontSize: '2rem', marginBottom: '0' }}>{turnosHoy.length}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Turnos Hoy</p>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10B981', padding: '1rem', borderRadius: '12px' }}>
            <Scissors size={28} />
          </div>
          <div>
            <h3 style={{ fontSize: '2rem', marginBottom: '0' }}>{completados}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Servicios Completados</p>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#F59E0B', padding: '1rem', borderRadius: '12px' }}>
            <Clock size={28} />
          </div>
          <div>
            <h3 style={{ fontSize: '2rem', marginBottom: '0' }}>{pendientes}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Pendientes / En Espera</p>
          </div>
        </div>

      </div>

      <div className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
        <h3 style={{ padding: '1.5rem', margin: 0, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>Próximos Turnos (Siguientes 5)</h3>
        {proximos.length === 0 ? (
          <p style={{ padding: '2rem', color: 'var(--text-muted)', textAlign: 'center' }}>No hay turnos próximos programados.</p>
        ) : (
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                <th style={{ padding: '1rem 1.5rem' }}>Fecha y Hora</th>
                <th style={{ padding: '1rem 1.5rem' }}>Cliente</th>
                <th style={{ padding: '1rem 1.5rem' }}>Servicio</th>
                <th style={{ padding: '1rem 1.5rem' }}>Profesional</th>
                <th style={{ padding: '1rem 1.5rem' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {proximos.map((t: any) => {
                const dateObj = new Date(t.fecha_inicio);
                const fecha = dateObj.toLocaleDateString('es-ES', { weekday: 'short', day: '2-digit', month: 'short' });
                const hora = dateObj.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
                return (
                  <tr key={t.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: '500' }}>
                      {fecha} - {hora}
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>{cliMap[t.cliente_id] || 'Cliente Desconocido'}</td>
                    <td style={{ padding: '1rem 1.5rem', color: 'var(--accent-tech)' }}>{t.servicio}</td>
                    <td style={{ padding: '1rem 1.5rem' }}>{profMap[t.profesional_id] || 'N/A'}</td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <span style={{ 
                        padding: '0.25rem 0.75rem', 
                        borderRadius: '99px', fontSize: '0.8rem', fontWeight: 'bold',
                        background: t.estado.toLowerCase() === 'completado' ? 'rgba(16,185,129,0.1)' : t.estado.toLowerCase() === 'pendiente' ? 'rgba(245,158,11,0.1)' : 'rgba(255,255,255,0.1)',
                        color: t.estado.toLowerCase() === 'completado' ? '#10B981' : t.estado.toLowerCase() === 'pendiente' ? '#F59E0B' : 'white'
                      }}>
                        {t.estado.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
