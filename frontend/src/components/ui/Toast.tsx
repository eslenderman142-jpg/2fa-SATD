import toast from 'react-hot-toast';
import { AlertTriangle, Info, ShieldAlert, X } from 'lucide-react';

function renderCustomToast(
  message: string,
  variant: 'info' | 'error' | 'warning',
  duration = 4000,
) {
  const palette = {
    info: {
      bg: '#EFF6FF',
      border: '#1D4ED8',
      text: '#1D4ED8',
      Icon: Info,
    },
    error: {
      bg: '#FEF2F2',
      border: '#DC2626',
      text: '#B91C1C',
      Icon: ShieldAlert,
    },
    warning: {
      bg: '#FFF7ED',
      border: '#EA580C',
      text: '#C2410C',
      Icon: AlertTriangle,
    },
  }[variant];

  const Icon = palette.Icon;

  return toast.custom(
    (t) => (
      <div
        role="alert"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: palette.bg,
          color: palette.text,
          border: `1px solid ${palette.border}`,
          borderLeft: `4px solid ${palette.border}`,
          borderRadius: '8px',
          padding: '12px 14px',
          boxShadow: '0 4px 12px rgba(15, 23, 42, 0.12)',
          maxWidth: '420px',
          fontSize: '13px',
          fontWeight: 600,
          opacity: t.visible ? 1 : 0,
          transition: 'opacity 0.2s ease',
        }}
      >
        <Icon size={18} style={{ flexShrink: 0 }} />
        <span style={{ flex: 1 }}>{message}</span>
        <button
          type="button"
          onClick={() => toast.dismiss(t.id)}
          aria-label="Cerrar notificación"
          style={{
            border: 'none',
            background: 'transparent',
            color: palette.text,
            cursor: 'pointer',
            padding: '2px',
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          <X size={16} />
        </button>
      </div>
    ),
    { duration },
  );
}

export function showSuccessToast(message: string) {
  return renderCustomToast(message, 'info', 3500);
}

export function showErrorToast(message: string) {
  return renderCustomToast(message, 'error', 5000);
}

export function showWarningToast(message: string) {
  return renderCustomToast(message, 'warning', 4500);
}
