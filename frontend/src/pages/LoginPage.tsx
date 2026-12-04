import React, { useState } from 'react';
import { Info, ShieldAlert } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';
import { validateRequired } from '../lib/validators';

export function LoginPage() {
  const { isAuthenticated, isInitializing, login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isInitializing) {
    return (
      <div className="login-page">
        <Spinner label="Verificando sesión..." />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleBlur = (field: 'username' | 'password') => {
    if (field === 'username') {
      setFieldErrors((prev) => ({
        ...prev,
        username: validateRequired(username, 'usuario'),
      }));
    } else {
      setFieldErrors((prev) => ({
        ...prev,
        password: validateRequired(password, 'contraseña'),
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = {
      username: validateRequired(username, 'usuario'),
      password: validateRequired(password, 'contraseña'),
    };
    setFieldErrors(nextErrors);
    setFormError(null);

    if (nextErrors.username || nextErrors.password) {
      return;
    }

    setSubmitting(true);
    try {
      await login(username.trim(), password);
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
      } else if (err instanceof Error) {
        setFormError(err.message);
      } else {
        setFormError('No se pudo iniciar sesión.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <ShieldAlert size={32} aria-hidden="true" />
          <div>
            <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}>
              SATD — Centro de Operaciones
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: '13px', opacity: 0.9 }}>
              Sistema de Apoyo a la Toma de Decisiones
            </p>
          </div>
        </div>

        <div className="login-body">
          {formError && (
            <div className="banner banner-error" role="alert">
              <ShieldAlert size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <Input
              label="Usuario"
              name="username"
              autoComplete="username"
              placeholder="Ingrese su nombre de usuario"
              value={username}
              error={fieldErrors.username}
              onBlur={() => handleBlur('username')}
              onChange={(e) => {
                const val = e.target.value;
                setUsername(val);
                if (fieldErrors.username) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    username: validateRequired(val, 'usuario'),
                  }));
                }
              }}
            />

            <Input
              label="Contraseña"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Ingrese su contraseña"
              value={password}
              error={fieldErrors.password}
              onBlur={() => handleBlur('password')}
              onChange={(e) => {
                const val = e.target.value;
                setPassword(val);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    password: validateRequired(val, 'contraseña'),
                  }));
                }
              }}
            />

            <Button
              type="submit"
              loading={submitting}
              loadingText="Iniciando sesión..."
              style={{ width: '100%', marginTop: '4px' }}
            >
              Iniciar sesión
            </Button>
          </form>

          <div className="banner banner-info" style={{ flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}>
              <Info size={16} aria-hidden="true" />
              <span>Credenciales de demostración</span>
            </div>
            <div style={{ fontSize: '12px', lineHeight: 1.6 }}>
              <div><strong>Administrador:</strong> admin / Admin123!</div>
              <div><strong>Analista:</strong> analista / Analista123!</div>
              <div><strong>Comandante:</strong> comandante / Comandante123!</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
