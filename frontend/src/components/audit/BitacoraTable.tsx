import { formatDateTime } from '../../lib/validators';
import { BitacoraEntry } from '../../types';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { Table, TableColumn } from '../ui/Table';

interface BitacoraTableProps {
  entries: BitacoraEntry[];
}

function getActionTone(accion: string) {
  if (accion.includes('FALLIDO') || accion.includes('ELIMINADO')) {
    return 'danger-solid' as const;
  }
  if (accion.includes('DECISION') || accion.includes('ACTUALIZADO')) {
    return 'warning-soft' as const;
  }
  return 'info' as const;
}

export function BitacoraTable({ entries }: BitacoraTableProps) {
  if (entries.length === 0) {
    return <EmptyState title="Aún no hay registros en la bitácora." />;
  }

  const columns: TableColumn<BitacoraEntry>[] = [
    {
      key: 'fecha_hora',
      header: 'Fecha y hora',
      render: (row) => formatDateTime(row.fecha_hora),
    },
    {
      key: 'usuario',
      header: 'Usuario',
      render: (row) => <strong>{row.username}</strong>,
    },
    {
      key: 'accion',
      header: 'Acción',
      render: (row) => <Badge tone={getActionTone(row.accion)}>{row.accion}</Badge>,
    },
    {
      key: 'detalle',
      header: 'Detalle',
      render: (row) => row.detalle,
    },
  ];

  return (
    <>
      <div className="table-desktop-only">
        <Table columns={columns} data={entries} rowKey={(row) => row.id} />
      </div>
      <div className="mobile-card-list">
        {entries.map((row) => (
          <article key={row.id} className="mobile-incident-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
              <Badge tone={getActionTone(row.accion)}>{row.accion}</Badge>
              <span style={{ fontSize: '12px', color: '#475569' }}>
                {formatDateTime(row.fecha_hora)}
              </span>
            </div>
            <div style={{ fontSize: '13px', fontWeight: 600 }}>Usuario: {row.username}</div>
            <div style={{ fontSize: '13px', color: '#0F172A' }}>{row.detalle}</div>
          </article>
        ))}
      </div>
    </>
  );
}
