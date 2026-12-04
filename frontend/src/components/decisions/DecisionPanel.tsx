import { Info, ShieldAlert } from 'lucide-react';
import { formatDateTime } from '../../lib/validators';
import { IncidentDetail } from '../../types';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import { RiskBadge } from '../ui/RiskBadge';

interface DecisionPanelProps {
  incident: IncidentDetail;
}

export function DecisionPanel({ incident }: DecisionPanelProps) {
  return (
    <Card title={`Detalle del incidente #${incident.id}`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <RiskBadge
            classification={incident.clasificacion_riesgo}
            score={incident.nivel_riesgo}
          />
          <Badge tone="info">{incident.tipo}</Badge>
          <Badge tone="neutral">{incident.estado}</Badge>
        </div>

        <div style={{ fontSize: '13px', color: '#475569' }}>
          <strong>Activo afectado:</strong> {incident.activo_nombre} ({incident.sector})
          <br />
          <strong>Evaluación:</strong> Probabilidad {incident.probabilidad} × Impacto{' '}
          {incident.impacto} · <strong>Registrado:</strong>{' '}
          {formatDateTime(incident.fecha_registro)}
        </div>

        <div
          style={{
            padding: '12px',
            borderRadius: '8px',
            background: '#F8FAFC',
            border: '1px solid #E2E8F0',
            fontSize: '14px',
          }}
        >
          {incident.descripcion}
        </div>

        <div
          className={`banner ${
            incident.clasificacion_riesgo === 'Crítico'
              ? 'banner-error'
              : incident.clasificacion_riesgo === 'Alto'
                ? 'banner-warning'
                : 'banner-info'
          }`}
          style={{ flexDirection: 'column', gap: '6px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
            {incident.clasificacion_riesgo === 'Crítico' ? (
              <ShieldAlert size={18} aria-hidden="true" />
            ) : (
              <Info size={18} aria-hidden="true" />
            )}
            <span>Acción recomendada prioritaria</span>
          </div>
          <div style={{ fontSize: '14px', fontWeight: 600 }}>
            {incident.recomendacion.accion_recomendada}
          </div>
        </div>

        <div>
          <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '8px', color: '#334155' }}>
            Plan de acciones sugeridas por el motor de recomendaciones:
          </div>
          <ol style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {incident.recomendacion.acciones.map((accion, idx) => (
              <li key={idx} style={{ color: '#0F172A', fontSize: '13px' }}>
                {accion}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Card>
  );
}
