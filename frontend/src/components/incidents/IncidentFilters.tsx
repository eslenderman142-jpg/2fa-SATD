import { Select } from '../ui/Select';

export interface IncidentFilterState {
  tipo: string;
  estado: string;
  clasificacion_riesgo: string;
}

interface IncidentFiltersProps {
  filters: IncidentFilterState;
  totalResults: number;
  loading?: boolean;
  onChange: (next: IncidentFilterState) => void;
}

export function IncidentFilters({
  filters,
  totalResults,
  loading = false,
  onChange,
}: IncidentFiltersProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div className="kpi-grid">
        <Select
          label="Tipo"
          value={filters.tipo}
          onChange={(e) => onChange({ ...filters, tipo: e.target.value })}
          options={[
            { value: '', label: 'Todos' },
            { value: 'ransomware', label: 'Ransomware' },
            { value: 'DDoS', label: 'DDoS' },
            { value: 'phishing', label: 'Phishing' },
            { value: 'intrusión SCADA', label: 'Intrusión SCADA' },
            { value: 'desinformación', label: 'Desinformación' },
          ]}
        />

        <Select
          label="Estado"
          value={filters.estado}
          onChange={(e) => onChange({ ...filters, estado: e.target.value })}
          options={[
            { value: '', label: 'Todos' },
            { value: 'Registrado', label: 'Registrado' },
            { value: 'En Mitigación', label: 'En Mitigación' },
            { value: 'Resuelto', label: 'Resuelto' },
          ]}
        />

        <Select
          label="Nivel de riesgo"
          value={filters.clasificacion_riesgo}
          onChange={(e) =>
            onChange({ ...filters, clasificacion_riesgo: e.target.value })
          }
          options={[
            { value: '', label: 'Todos' },
            { value: 'Crítico', label: 'Crítico' },
            { value: 'Alto', label: 'Alto' },
            { value: 'Medio', label: 'Medio' },
            { value: 'Bajo', label: 'Bajo' },
          ]}
        />
      </div>

      <div className="field-helper-text" style={{ fontWeight: 600 }}>
        {loading
          ? 'Actualizando listado...'
          : `Mostrando ${totalResults} ${totalResults === 1 ? 'incidente' : 'incidentes'}`}
      </div>
    </div>
  );
}
