import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { RiskMatrix } from '../components/risk/RiskMatrix';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ErrorState } from '../components/ui/ErrorState';
import { PageHeader } from '../components/ui/PageHeader';
import { Skeleton } from '../components/ui/Skeleton';
import { apiFetch } from '../lib/api';
import { Incident } from '../types';

export function MatrizPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadIncidents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<Incident[]>('/incidentes');
      setIncidents(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo cargar la matriz de riesgo.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadIncidents();
  }, [loadIncidents]);

  return (
    <>
      <PageHeader
        title="Matriz de Riesgo 5×5"
        subtitle="Distribución de incidentes según Probabilidad (1–5) e Impacto (1–5)"
        action={
          <Button variant="ghost" size="sm" onClick={loadIncidents} disabled={loading}>
            <RefreshCw size={15} aria-hidden="true" />
            <span>Actualizar</span>
          </Button>
        }
      />

      <Card>
        {loading && <Skeleton height={340} />}
        {!loading && error && <ErrorState message={error} onRetry={loadIncidents} />}
        {!loading && !error && <RiskMatrix incidents={incidents} />}
      </Card>
    </>
  );
}
