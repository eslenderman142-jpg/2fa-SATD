import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { BitacoraTable } from '../components/audit/BitacoraTable';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ErrorState } from '../components/ui/ErrorState';
import { PageHeader } from '../components/ui/PageHeader';
import { Skeleton } from '../components/ui/Skeleton';
import { apiFetch } from '../lib/api';
import { BitacoraEntry } from '../types';

export function BitacoraPage() {
  const [entries, setEntries] = useState<BitacoraEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBitacora = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<BitacoraEntry[]>('/bitacora?limit=200');
      setEntries(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo cargar la bitácora de auditoría.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBitacora();
  }, [loadBitacora]);

  return (
    <>
      <PageHeader
        title="Bitácora de Auditoría"
        subtitle="Trazabilidad cronológica de accesos, operaciones sobre incidentes y decisiones tomadas"
        action={
          <Button variant="ghost" size="sm" onClick={loadBitacora} disabled={loading}>
            <RefreshCw size={15} aria-hidden="true" />
            <span>Actualizar</span>
          </Button>
        }
      />

      <Card title="Registro de eventos">
        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Skeleton height={42} />
            <Skeleton height={42} />
            <Skeleton height={42} />
            <Skeleton height={42} />
          </div>
        )}

        {!loading && error && <ErrorState message={error} onRetry={loadBitacora} />}

        {!loading && !error && <BitacoraTable entries={entries} />}
      </Card>
    </>
  );
}
