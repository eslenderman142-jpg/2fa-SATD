import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/guards/ProtectedRoute';
import { AppShell } from './components/layout/AppShell';
import { ErrorState } from './components/ui/ErrorState';
import { AuthProvider } from './context/AuthContext';
import { getApiBaseUrl } from './lib/api';
import { ActivosPage } from './pages/ActivosPage';
import { BitacoraPage } from './pages/BitacoraPage';
import { DashboardPage } from './pages/DashboardPage';
import { DecisionesPage } from './pages/DecisionesPage';
import { IncidentesPage } from './pages/IncidentesPage';
import { LoginPage } from './pages/LoginPage';
import { MatrizPage } from './pages/MatrizPage';
import { UsuariosPage } from './pages/UsuariosPage';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppShell>
              <DashboardPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/incidentes"
        element={
          <ProtectedRoute>
            <AppShell>
              <IncidentesPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/matriz"
        element={
          <ProtectedRoute>
            <AppShell>
              <MatrizPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/decisiones"
        element={
          <ProtectedRoute>
            <AppShell>
              <DecisionesPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/activos"
        element={
          <ProtectedRoute>
            <AppShell>
              <ActivosPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/bitacora"
        element={
          <ProtectedRoute allowedRoles={['Administrador', 'Comandante']}>
            <AppShell>
              <BitacoraPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/usuarios"
        element={
          <ProtectedRoute allowedRoles={['Administrador']}>
            <AppShell>
              <UsuariosPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  let configError: string | null = null;
  try {
    getApiBaseUrl();
  } catch (err) {
    configError =
      err instanceof Error
        ? err.message
        : 'Error de configuración: falta la variable de entorno VITE_API_URL.';
  }

  if (configError) {
    console.error(configError);
    return (
      <div className="login-page">
        <div style={{ maxWidth: '520px', width: '100%' }}>
          <ErrorState message={configError} />
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
