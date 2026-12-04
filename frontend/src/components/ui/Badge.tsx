import React from 'react';

export type BadgeTone =
  | 'neutral'
  | 'info'
  | 'warning-soft'
  | 'warning-solid'
  | 'danger-solid';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  const toneClass = {
    neutral: 'badge-neutral',
    info: 'badge-info',
    'warning-soft': 'badge-warning-soft',
    'warning-solid': 'badge-warning-solid',
    'danger-solid': 'badge-danger-solid',
  }[tone];

  return <span className={`badge ${toneClass} ${className}`.trim()}>{children}</span>;
}
