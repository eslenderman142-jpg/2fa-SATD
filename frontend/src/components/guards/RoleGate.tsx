import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRoleName } from '../../types';

interface RoleGateProps {
  allowedRoles: UserRoleName[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function RoleGate({ allowedRoles, children, fallback = null }: RoleGateProps) {
  const { user } = useAuth();
  if (!user || !allowedRoles.includes(user.rol.nombre)) {
    return <>{fallback}</>;
  }
  return <>{children}</>;
}
