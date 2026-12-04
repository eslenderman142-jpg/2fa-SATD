import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRoleName } from '../../types';
import { Spinner } from '../ui/Spinner';
import { ErrorState } from '../ui/ErrorState';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRoleName[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isInitializing, user } = useAuth();

  if (isInitializing) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner label="Verificando sesión..." />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.rol.nombre)) {
    return (
      <div className="page-content">
        <ErrorState message="No tiene permisos para acceder a esta sección del sistema." />
      </div>
    );
  }

  return <>{children}</>;
}
