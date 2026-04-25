'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Scissors, DollarSign, Loader2 } from 'lucide-react';

interface Servicio {
  id: number;
  empresa_id: number;
  nombre: string;
  precio: number;
  duracion_minutos: number;
  activo: boolean;
}

export default function AdminServicios() {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ nombre: '', precio: 0, duracion_minutos: 30 });

  const loadServicios = async () => {
    setLoading(true);
    try {
      const resp = await fetch('/api/proxy/servicios');
      const data = await resp.json();
      setServicios(Array.isArray(data) ? data : []);
    } catch(e) { console.error(e) }
    setLoading(false);
  };

  useEffect(() => { loadServicios(); }, []);

  const handleOpenModal = (servicio?: Servicio) => {
    if (servicio) {
      setEditingId(servicio.id);
      setFormData({ nombre: servicio.nombre, precio: servicio.precio, duracion_minutos: servicio.duracion_minutos || 30 });
    } else {
      setEditingId(null);
      setFormData({ nombre: '', precio: 0, duracion_minutos: 30 });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = editingId ? `/api/proxy/servicios/${editingId}` : '/api/proxy/servicios/';
    const res = await fetch(endpoint, {
      method: editingId ? 'PATCH' : 'POST',
      body: JSON.stringify(formData),
      headers: { 'Content-Type': 'application/json' }
    });
    if (res.ok) {
      setIsModalOpen(false);
      loadServicios();
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Seguro que deseas eliminar este servicio?')) return;
    const res = await fetch(`/api/proxy/servicios/${id}`, { method: 'DELETE' });
    if (res.ok) loadServicios();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Mis Servicios</h1>
          <p style={{ color: 'var(--text-muted)' }}>Administra los servicios de tu negocio y sus precios.</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Nuevo Servicio
        </button>
      </div>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '3rem', display: 'flex', justifyContent: 'center' }}>
            <Loader2 className="text-accent" style={{ animation: 'spin 1.5s linear infinite' }} size={40} />
          </div>
        ) : servicios.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No tienes servicios cargados. ¡Crea el primero usando el botón de arriba!
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '1.25rem' }}>Servicio</th>
                <th style={{ padding: '1.25rem' }}>Precio</th>
                <th style={{ padding: '1.25rem' }}>Demora (min)</th>
                <th style={{ padding: '1.25rem', textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {servicios.map((s) => (
                <tr key={s.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s', cursor: 'pointer' }} className="hover:bg-slate-800/30">
                  <td style={{ padding: '1.25rem', fontWeight: '500' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ background: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent-tech)', padding: '0.5rem', borderRadius: '8px' }}>
                         <Scissors size={20} />
                      </div>
                      {s.nombre}
                    </div>
                  </td>
                  <td style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>
                     ${s.precio.toFixed(2)}
                  </td>
                  <td style={{ padding: '1.25rem', color: 'var(--text-muted)' }}>
                     {s.duracion_minutos || 30} min
                  </td>
                  <td style={{ padding: '1.25rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button onClick={() => handleOpenModal(s)} style={{ background: 'transparent', border: 'none', color: 'var(--accent-tech)', cursor: 'pointer', padding: '0.5rem', borderRadius: '4px' }} className="hover:bg-cyan-900/30">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => handleDelete(s.id)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.5rem', borderRadius: '4px' }} className="hover:bg-red-900/30">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal - Basic Glass Implementation */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, backdropFilter: 'blur(5px)' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '450px', padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
              {editingId ? 'Editar Servicio' : 'Nuevo Servicio'}
            </h2>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Nombre del Servicio</label>
                <div style={{ position: 'relative' }}>
                  <Scissors size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: 'var(--text-muted)' }} />
                  <input 
                    type="text" required autoFocus
                    style={{ paddingLeft: '3rem' }}
                    value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})}
                    placeholder="Ej: Corte Clásico"
                  />
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Precio Base</label>
                  <div style={{ position: 'relative' }}>
                    <DollarSign size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: 'var(--accent-tech)' }} />
                    <input 
                      type="number" step="0.01" required min="0"
                      style={{ paddingLeft: '3rem', color: 'var(--accent-tech)', fontWeight: 'bold' }}
                      value={formData.precio || ''} onChange={e => setFormData({...formData, precio: parseFloat(e.target.value) || 0})}
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Demora (min)</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="number" required min="1" step="1"
                      style={{ paddingLeft: '1rem' }}
                      value={formData.duracion_minutos || ''} onChange={e => setFormData({...formData, duracion_minutos: parseInt(e.target.value) || 30})}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)', padding: '0.75rem 1.5rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>Cancelar</button>
                <button type="submit" className="btn-primary">Guardar Servicio</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
