import { formatDateTime } from '../../lib/validators';
import { Decision } from '../../types';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Table, TableColumn } from '../ui/Table';

interface DecisionHistoryProps {
  decisions: Decision[];
}

export function DecisionHistory({ decisions }: DecisionHistoryProps) {
  const columns: TableColumn<Decision>[] = [
    {
      key: 'fecha',
      header: 'Fecha',
      render: (row) => formatDateTime(row.fecha_decision),
    },
    {
      key: 'usuario',
      header: 'Usuario',
      render: (row) => row.usuario_nombre,
    },
    {
      key: 'accion_recomendada',
      header: 'Acción recomendada',
      render: (row) => row.accion_recomendada,
    },
    {
      key: 'decision_final',
      header: 'Decisión final',
      render: (row) => <Badge tone="info">{row.decision_final}</Badge>,
    },
    {
      key: 'justificacion',
      header: 'Justificación',
      render: (row) => row.justificacion,
    },
  ];

  return (
    <Card title="Historial de decisiones">
      {decisions.length === 0 ? (
        <EmptyState
          title="Sin decisiones registradas"
          description="Todavía no se ha registrado ninguna decisión oficial para este incidente."
        />
      ) : (
        <>
          <div className="table-desktop-only">
            <Table columns={columns} data={decisions} rowKey={(row) => row.id} />
          </div>
          <div className="mobile-card-list">
            {decisions.map((row) => (
              <article key={row.id} className="mobile-incident-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                  <Badge tone="info">{row.decision_final}</Badge>
                  <span style={{ fontSize: '12px', color: '#475569' }}>
                    {formatDateTime(row.fecha_decision)}
                  </span>
                </div>
                <div style={{ fontSize: '13px', fontWeight: 600 }}>{row.usuario_nombre}</div>
                <div style={{ fontSize: '12px', color: '#475569' }}>
                  <strong>Recomendación:</strong> {row.accion_recomendada}
                </div>
                <div style={{ fontSize: '13px' }}>{row.justificacion}</div>
              </article>
            ))}
          </div>
        </>
      )}
    </Card>
  );
}
