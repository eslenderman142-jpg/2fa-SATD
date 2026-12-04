import React from 'react';
import { Incident } from '../../types';
import { RiskBadge } from '../ui/RiskBadge';
import { RiskMatrixCell } from './RiskMatrixCell';

interface RiskMatrixProps {
  incidents: Incident[];
}

const PROBABILITY_ROWS = [5, 4, 3, 2, 1];
const IMPACT_COLS = [1, 2, 3, 4, 5];

export function RiskMatrix({ incidents }: RiskMatrixProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#475569' }}>Leyenda:</span>
        <RiskBadge classification="Bajo" />
        <RiskBadge classification="Medio" />
        <RiskBadge classification="Alto" />
        <RiskBadge classification="Crítico" />
        <span style={{ fontSize: '12px', color: '#475569' }}>
          (Haga clic en un chip #ID para ir al panel de decisiones)
        </span>
      </div>

      <div className="matrix-scroll">
        <div className="matrix-grid" role="grid" aria-label="Matriz de Riesgo 5 por 5">
          <div className="matrix-axis-header">Prob. \ Imp.</div>
          {IMPACT_COLS.map((imp) => (
            <div key={`col-${imp}`} className="matrix-axis-header">
              Impacto {imp}
            </div>
          ))}

          {PROBABILITY_ROWS.map((prob) => (
            <React.Fragment key={`row-${prob}`}>
              <div className="matrix-axis-header">Prob. {prob}</div>
              {IMPACT_COLS.map((imp) => {
                const cellIncidents = incidents.filter(
                  (inc) => inc.probabilidad === prob && inc.impacto === imp,
                );
                return (
                  <RiskMatrixCell
                    key={`cell-${prob}-${imp}`}
                    probabilidad={prob}
                    impacto={imp}
                    incidents={cellIncidents}
                  />
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
