import { Pencil, Scale, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatDateTime } from '../../lib/validators';
import { Incident } from '../../types';
import { RoleGate } from '../guards/RoleGate';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { RiskBadge } from '../ui/RiskBadge';
import { Table, TableColumn } from '../ui/Table';

interface IncidentTableProps {
  incidents: Incident[];
  onEdit: (incident: Incident) => void;
  onDeleteRequest: (incident: Incident) => void;
}

function StatusBadge({ estado }: { estado: Incident['estado'] }) {
  const tone =
    estado === 'Resuelto'
      ? 'neutral'
      : estado === 'En Mitigación'
        ? 'warning-soft'
        : 'info';
  return <Badge tone={tone}>{estado}</Badge>;
}

export function IncidentTable({
  incidents,
  onEdit,
  onDeleteRequest,
}: IncidentTableProps) {
  const navigate = useNavigate();

  if (incidents.length === 0) {
    return (
      <EmptyState
        title="No se encontraron incidentes"
        description="Ajuste los filtros seleccionados o registre un nuevo incidente de ciberseguridad."
      />
    );
  }

  const columns: TableColumn<Incident>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (row) => <strong>#{row.id}</strong>,
    },
    {
      key: 'fecha',
      header: 'Fecha',
      render: (row) => formatDateTime(row.fecha_registro),
    },
    {
      key: 'tipo',
      header: 'Tipo',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.tipo}</div>
          <div style={{ fontSize: '12px', color: '#475569' }}>{row.activo_nombre}</div>
        </div>
      ),
    },
    {
      key: 'sector',
      header: 'Sector',
      render: (row) => row.sector,
    },
    {
      key: 'prob',
      header: 'Prob.',
      render: (row) => row.probabilidad,
    },
    {
      key: 'imp',
      header: 'Impacto',
      render: (row) => row.impacto,
    },
    {
      key: 'riesgo',
      header: 'Riesgo',
      render: (row) => (
        <RiskBadge classification={row.clasificacion_riesgo} score={row.nivel_riesgo} />
      ),
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (row) => <StatusBadge estado={row.estado} />,
    },
    {
      key: 'acciones',
      header: 'Acciones',
      render: (row) => (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/decisiones?incidente_id=${row.id}`)}
          >
            <Scale size={14} aria-hidden="true" />
            <span>Decisión</span>
          </Button>

          <RoleGate allowedRoles={['Administrador', 'Analista']}>
            <Button variant="ghost" size="sm" onClick={() => onEdit(row)}>
              <Pencil size={14} aria-hidden="true" />
              <span>Editar</span>
            </Button>
          </RoleGate>

          <RoleGate allowedRoles={['Administrador']}>
            <Button variant="danger" size="sm" onClick={() => onDeleteRequest(row)}>
              <Trash2 size={14} aria-hidden="true" />
              <span>Eliminar</span>
            </Button>
          </RoleGate>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="table-desktop-only">
        <Table columns={columns} data={incidents} rowKey={(row) => row.id} />
      </div>

      <div className="mobile-card-list">
        {incidents.map((row) => (
          <article key={row.id} className="mobile-incident-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <strong>#{row.id} · {row.tipo}</strong>
              <RiskBadge classification={row.clasificacion_riesgo} score={row.nivel_riesgo} />
            </div>
            <div style={{ fontSize: '13px', color: '#475569' }}>
              {row.activo_nombre} ({row.sector})
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '12px', color: '#475569' }}>
                Prob: {row.probabilidad} · Imp: {row.impacto} · {formatDateTime(row.fecha_registro)}
              </span>
              <StatusBadge estado={row.estado} />
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '4px' }}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/decisiones?incidente_id=${row.id}`)}
              >
                <Scale size={14} aria-hidden="true" />
                <span>Decisión</span>
              </Button>
              <RoleGate allowedRoles={['Administrador', 'Analista']}>
                <Button variant="ghost" size="sm" onClick={() => onEdit(row)}>
                  <Pencil size={14} aria-hidden="true" />
                  <span>Editar</span>
                </Button>
              </RoleGate>
              <RoleGate allowedRoles={['Administrador']}>
                <Button variant="danger" size="sm" onClick={() => onDeleteRequest(row)}>
                  <Trash2 size={14} aria-hidden="true" />
                  <span>Eliminar</span>
                </Button>
              </RoleGate>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
