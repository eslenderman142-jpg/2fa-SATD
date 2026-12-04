import { ShieldAlert } from 'lucide-react';
import { RoleMenu } from './RoleMenu';

export function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Menú lateral">
      <div className="sidebar-brand">
        <span className="sidebar-brand-icon">
          <ShieldAlert size={20} aria-hidden="true" />
        </span>
        <div>
          <div className="sidebar-brand-title">SATD — COE</div>
          <div className="sidebar-brand-sub">Bolivia · Cibercrisis</div>
        </div>
      </div>
      <RoleMenu />
    </aside>
  );
}
