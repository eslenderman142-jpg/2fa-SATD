import { LogOut, Menu } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface TopbarProps {
  onOpenDrawer: () => void;
}

export function Topbar({ onOpenDrawer }: TopbarProps) {
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenDrawer}
          aria-label="Abrir menú de navegación"
        >
          <Menu size={20} />
        </button>
        <div className="topbar-title">Sistema de Apoyo a la Toma de Decisiones</div>
      </div>

      <div className="topbar-right">
        {user && (
          <div className="topbar-user">
            <span className="topbar-username">{user.nombre_completo}</span>
            <Badge tone="info">{user.rol.nombre}</Badge>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          loading={loggingOut}
          loadingText="Saliendo..."
        >
          <LogOut size={16} aria-hidden="true" />
          <span>Cerrar sesión</span>
        </Button>
      </div>
    </header>
  );
}
