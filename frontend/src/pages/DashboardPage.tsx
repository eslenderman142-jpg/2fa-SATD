import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Server, ShieldAlert, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ErrorState } from '../components/ui/ErrorState';
import { KpiCard } from '../components/ui/KpiCard';
import { PageHeader } from '../components/ui/PageHeader';
import { RiskBadge } from '../components/ui/RiskBadge';
import { Skeleton } from '../components/ui/Skeleton';
import { apiFetch } from '../lib/api';
import { DashboardSummary } from '../types';

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<DashboardSummary>('/dashboard/resumen');
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const totalIncidentes = summary
    ? summary.porRiesgo.reduce((acc, item) => acc + item.total, 0)
    : 0;
  const totalCriticos =
    summary?.porRiesgo.find((item) => item.clasificacion_riesgo === 'Crítico')?.total ?? 0;
  const maxSectorCount = summary
    ? Math.max(1, ...summary.porSector.map((s) => s.total))
    : 1;

  return (
    <>
      <PageHeader
        title="Dashboard de Crisis Cibernética"
        subtitle="Panorama operativo de incidentes activos, nivel de riesgo y sectores críticos en Bolivia"
        action={
          <Button variant="ghost" size="sm" onClick={loadSummary} disabled={loading}>
            <RefreshCw size={15} aria-hidden="true" />
            <span>Actualizar</span>
          </Button>
        }
      />

      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="kpi-grid">
            <Card>
              <Skeleton height={88} />
            </Card>
            <Card>
              <Skeleton height={88} />
            </Card>
            <Card>
              <Skeleton height={88} />
            </Card>
          </div>
          <div className="grid-2">
            <Card>
              <Skeleton height={180} />
            </Card>
            <Card>
              <Skeleton height={180} />
            </Card>
          </div>
        </div>
      )}

      {!loading && error && <ErrorState message={error} onRetry={loadSummary} />}

      {!loading && !error && summary && (
        <>
          <div className="kpi-grid">
            <KpiCard
              label="Incidentes activos"
              value={summary.incidentesActivos}
              icon={<AlertTriangle size={16} style={{ color: '#EA580C' }} aria-hidden="true" />}
              helper="Incidentes en estado Registrado o En Mitigación"
            />
            <KpiCard
              label="Incidentes en nivel Crítico"
              value={totalCriticos}
              icon={<ShieldAlert size={16} style={{ color: '#DC2626' }} aria-hidden="true" />}
              helper="Puntuación de riesgo entre 15 y 25"
            />
            <KpiCard
              label="Total de incidentes registrados"
              value={totalIncidentes}
              icon={<Server size={16} style={{ color: '#2563EB' }} aria-hidden="true" />}
              helper="Incluye incidentes resueltos y en curso"
            />
          </div>

          <div className="grid-2">
            <Card title="Incidentes por nivel de riesgo">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {summary.porRiesgo.map((item) => (
                  <div
                    key={item.clasificacion_riesgo}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                    }}
                  >
                    <RiskBadge classification={item.clasificacion_riesgo} />
                    <span
                      style={{
                        fontSize: '20px',
                        fontWeight: 700,
                        fontVariantNumeric: 'tabular-nums',
                        color: '#0F172A',
                      }}
                    >
                      {item.total}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Incidentes por sector afectado">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {summary.porSector.map((item) => {
                  const pct = Math.round((item.total / maxSectorCount) * 100);
                  return (
                    <div key={item.sector} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                        <span style={{ fontWeight: 600, color: '#0F172A' }}>{item.sector}</span>
                        <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                          {item.total}
                        </span>
                      </div>
                      <div className="sector-bar-track">
                        <div className="sector-bar-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </>
      )}
    </>
  );
}
