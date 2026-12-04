import { ShieldAlert } from 'lucide-react';
import { Button } from './Button';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      style={{
        padding: '24px 16px',
        border: '1px solid #FECACA',
        borderRadius: '10px',
        background: '#FEF2F2',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '10px',
        textAlign: 'center',
      }}
    >
      <ShieldAlert size={28} style={{ color: '#DC2626' }} />
      <div style={{ fontWeight: 600, color: '#B91C1C' }}>{message}</div>
      {onRetry && (
        <Button variant="danger" size="sm" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  );
}
