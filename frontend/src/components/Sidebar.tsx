'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, Users, Briefcase, Settings, LogOut } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Calendar className="text-accent" />
        <span>Matrix Turnos</span>
      </div>
      <nav className="sidebar-nav">
        <Link href="/dashboard" className={`sidebar-link ${pathname === '/dashboard' ? 'active' : ''}`}>
          <Calendar size={20} /> Entradas / Calendario
        </Link>
        <Link href="/usuarios" className={`sidebar-link ${pathname.startsWith('/usuarios') ? 'active' : ''}`}>
          <Users size={20} /> Usuarios
        </Link>
        <Link href="/servicios" className={`sidebar-link ${pathname.startsWith('/servicios') ? 'active' : ''}`}>
          <Briefcase size={20} /> Servicios
        </Link>
        <a href="#" onClick={(e) => { e.preventDefault(); alert('El módulo de configuración estará disponible en la próxima versión.'); }} className="sidebar-link">
          <Settings size={20} /> Configuración
        </a>
      </nav>
      <div className="p-4 mt-auto">
        <button className="btn-secondary flex items-center justify-center gap-2" style={{ width: '100%', borderColor: 'rgba(239, 68, 68, 0.3)', color: '#F87171' }}>
          <LogOut size={18} /> Salir al Hub
        </button>
      </div>
    </aside>
  );
}
