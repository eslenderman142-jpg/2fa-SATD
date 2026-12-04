import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import { RiskClassification } from '../../types';
import { Badge, BadgeTone } from './Badge';

interface RiskBadgeProps {
  classification: RiskClassification | string;
  score?: number;
}

export function RiskBadge({ classification, score }: RiskBadgeProps) {
  const mapping: Record<string, { tone: BadgeTone; Icon: typeof Info }> = {
    Bajo: { tone: 'neutral', Icon: Info },
    Medio: { tone: 'warning-soft', Icon: AlertTriangle },
    Alto: { tone: 'warning-solid', Icon: AlertTriangle },
    Crítico: { tone: 'danger-solid', Icon: ShieldAlert },
  };

  const config = mapping[classification] ?? mapping.Bajo;
  const Icon = config.Icon;

  return (
    <Badge tone={config.tone}>
      <Icon size={13} aria-hidden="true" />
      <span>{score !== undefined ? `${score} – ${classification}` : classification}</span>
    </Badge>
  );
}
