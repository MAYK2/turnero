import { Bell, Search, User } from 'lucide-react';

export default function Topbar() {
  return (
    <header className="topbar">
      <div className="search-box">
        <Search className="search-icon" size={18} style={{ position: 'absolute', left: '1rem', color: 'var(--text-muted)' }} />
        <input 
          type="text" 
          placeholder="Buscar clientes o turnos..." 
          style={{ paddingLeft: '2.5rem', borderRadius: '99px', background: 'rgba(255,255,255,0.03)', border: 'none' }}
        />
      </div>
      <div className="user-panel flex items-center gap-4">
        <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
          <Bell size={20} />
        </button>
        <div 
          className="user-avatar" 
          style={{ 
            width: '40px', height: '40px', borderRadius: '50%', 
            background: 'linear-gradient(135deg, var(--accent-tech), #0891B2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
          }}
        >
          <User size={20} />
        </div>
      </div>
    </header>
  );
}
