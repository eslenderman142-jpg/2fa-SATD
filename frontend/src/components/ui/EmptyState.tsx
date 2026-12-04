import React from 'react';
import { Info } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '32px 16px',
        border: '1px dashed #CBD5E1',
        borderRadius: '10px',
        background: '#F8FAFC',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <Info size={28} style={{ color: '#2563EB' }} />
      <div style={{ fontWeight: 600, color: '#0F172A', fontSize: '15px' }}>{title}</div>
      {description && (
        <div style={{ color: '#475569', fontSize: '13px', maxWidth: '440px' }}>{description}</div>
      )}
      {action && <div style={{ marginTop: '8px' }}>{action}</div>}
    </div>
  );
}
