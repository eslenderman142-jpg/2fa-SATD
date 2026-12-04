import { useNavigate } from 'react-router-dom';
import { Incident } from '../../types';

interface RiskMatrixCellProps {
  probabilidad: number;
  impacto: number;
  incidents: Incident[];
}

export function RiskMatrixCell({
  probabilidad,
  impacto,
  incidents,
}: RiskMatrixCellProps) {
  const navigate = useNavigate();
  const score = probabilidad * impacto;

  const cellClass =
    score <= 4
      ? 'matrix-cell-low'
      : score <= 9
        ? 'matrix-cell-medium'
        : score <= 14
          ? 'matrix-cell-high'
          : 'matrix-cell-critical';

  const label =
    score <= 4
      ? 'Bajo'
      : score <= 9
        ? 'Medio'
        : score <= 14
          ? 'Alto'
          : 'Crítico';

  return (
    <div className={`matrix-cell ${cellClass}`}>
      <div className="matrix-cell-score">
        <span>{score}</span>
        <span style={{ fontSize: '11px', fontWeight: 600 }}>{label}</span>
      </div>
      <div className="matrix-chips">
        {incidents.map((inc) => (
          <button
            key={inc.id}
            type="button"
            className="matrix-chip"
            title={`#${inc.id}: ${inc.tipo} (${inc.estado})`}
            onClick={() => navigate(`/decisiones?incidente_id=${inc.id}`)}
          >
            #{inc.id}
          </button>
        ))}
      </div>
    </div>
  );
}
