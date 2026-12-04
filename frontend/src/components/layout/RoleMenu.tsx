import {
  Grid3x3,
  LayoutDashboard,
  Scale,
  ScrollText,
  Server,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRoleName } from '../../types';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: UserRoleName[];
}

const NAV_ITEMS: NavItem[] = [
  {
    to: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: ['Administrador', 'Analista', 'Comandante'],
  },
  {
    to: '/incidentes',
    label: 'Incidentes',
    icon: ShieldAlert,
    roles: ['Administrador', 'Analista', 'Comandante'],
  },
  {
    to: '/matriz',
    label: 'Matriz de Riesgo',
    icon: Grid3x3,
    roles: ['Administrador', 'Analista', 'Comandante'],
  },
  {
    to: '/decisiones',
    label: 'Decisiones',
    icon: Scale,
    roles: ['Administrador', 'Analista', 'Comandante'],
  },
  {
    to: '/activos',
    label: 'Activos Críticos',
    icon: Server,
    roles: ['Administrador', 'Analista', 'Comandante'],
  },
  {
    to: '/bitacora',
    label: 'Bitácora',
    icon: ScrollText,
    roles: ['Administrador', 'Comandante'],
  },
  {
    to: '/usuarios',
    label: 'Usuarios',
    icon: Users,
    roles: ['Administrador'],
  },
];

interface RoleMenuProps {
  onNavigate?: () => void;
}

export function RoleMenu({ onNavigate }: RoleMenuProps) {
  const { user } = useAuth();
  const role = user?.rol.nombre;

  const allowedItems = NAV_ITEMS.filter((item) => role && item.roles.includes(role));

  return (
    <nav className="role-menu" aria-label="Navegación principal">
      {allowedItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onNavigate}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
