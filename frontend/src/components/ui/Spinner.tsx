import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  label?: string;
}

export function Spinner({ label = 'Cargando...' }: SpinnerProps) {
  return (
    <div
      role="status"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        padding: '24px',
        color: '#475569',
        fontWeight: 600,
      }}
    >
      <Loader2 size={20} className="spin" style={{ color: '#2563EB' }} />
      <span>{label}</span>
    </div>
  );
}
