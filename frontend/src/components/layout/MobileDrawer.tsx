import { ShieldAlert, X } from 'lucide-react';
import { RoleMenu } from './RoleMenu';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  if (!open) return null;

  return (
    <div className="drawer-overlay" role="dialog" aria-modal="true" aria-label="Menú de navegación" onClick={onClose}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="sidebar-brand-icon">
              <ShieldAlert size={18} aria-hidden="true" />
            </span>
            <div>
              <div className="sidebar-brand-title">SATD — COE</div>
              <div className="sidebar-brand-sub">Bolivia · Cibercrisis</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="btn btn-ghost btn-sm"
            style={{ minWidth: '44px', minHeight: '44px', padding: '8px' }}
          >
            <X size={20} />
          </button>
        </div>
        <RoleMenu onNavigate={onClose} />
      </div>
    </div>
  );
}
