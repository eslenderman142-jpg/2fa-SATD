import { useCallback, useEffect, useState } from 'react';
import { Info } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { DecisionForm } from '../components/decisions/DecisionForm';
import { DecisionHistory } from '../components/decisions/DecisionHistory';
import { DecisionPanel } from '../components/decisions/DecisionPanel';
import { RoleGate } from '../components/guards/RoleGate';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { PageHeader } from '../components/ui/PageHeader';
import { Select } from '../components/ui/Select';
import { Skeleton } from '../components/ui/Skeleton';
import { Spinner } from '../components/ui/Spinner';
import { showSuccessToast } from '../components/ui/Toast';
import { apiFetch } from '../lib/api';
import { Decision, Incident, IncidentDetail } from '../types';

export function DecisionesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryIncidentId = searchParams.get('incidente_id');

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedId, setSelectedId] = useState<string>(queryIncidentId ?? '');
  const [incidentDetail, setIncidentDetail] = useState<IncidentDetail | null>(null);
  const [decisions, setDecisions] = useState<Decision[]>([]);

  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadIncidentsList = useCallback(async () => {
    setLoadingList(true);
    setListError(null);
    try {
      const list = await apiFetch<Incident[]>('/incidentes');
      setIncidents(list);
      if (list.length > 0) {
        const requested = queryIncidentId
          ? list.find((item) => String(item.id) === queryIncidentId)
          : undefined;
        const targetId = requested ? String(requested.id) : String(list[0].id);
        setSelectedId(targetId);
      }
    } catch (err) {
      setListError(
        err instanceof Error ? err.message : 'No se pudieron cargar los incidentes.',
      );
    } finally {
      setLoadingList(false);
    }
  }, [queryIncidentId]);

  const loadIncidentDecisionData = useCallback(async (id: string) => {
    if (!id) {
      setIncidentDetail(null);
      setDecisions([]);
      return;
    }

    setLoadingDetail(true);
    setDetailError(null);
    try {
      const [detail, history] = await Promise.all([
        apiFetch<IncidentDetail>(`/incidentes/${id}`),
        apiFetch<Decision[]>(`/decisiones?incidente_id=${id}`),
      ]);
      setIncidentDetail(detail);
      setDecisions(history);
    } catch (err) {
      setDetailError(
        err instanceof Error
          ? err.message
          : 'No se pudo cargar el detalle y las decisiones del incidente.',
      );
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    void loadIncidentsList();
  }, [loadIncidentsList]);

  useEffect(() => {
    if (selectedId) {
      void loadIncidentDecisionData(selectedId);
    }
  }, [selectedId, loadIncidentDecisionData]);

  const handleSelectChange = (newId: string) => {
    setSelectedId(newId);
    if (newId) {
      setSearchParams({ incidente_id: newId });
    } else {
      setSearchParams({});
    }
  };

  const handleDecisionSubmit = async (values: {
    decision_final: string;
    justificacion: string;
  }) => {
    if (!selectedId) return;
    setSubmitting(true);
    try {
      await apiFetch<Decision>('/decisiones', {
        method: 'POST',
        body: JSON.stringify({
          incidente_id: Number(selectedId),
          decision_final: values.decision_final,
          justificacion: values.justificacion,
        }),
      });
      showSuccessToast('Decisión registrada correctamente.');
      await loadIncidentDecisionData(selectedId);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Panel de Decisiones y Recomendaciones"
        subtitle="Evaluación de acciones sugeridas por el motor y registro formal de la decisión del Comandante"
      />

      {loadingList && (
        <Card>
          <Skeleton height={64} />
        </Card>
      )}

      {!loadingList && listError && (
        <ErrorState message={listError} onRetry={loadIncidentsList} />
      )}

      {!loadingList && !listError && incidents.length === 0 && (
        <EmptyState
          title="No hay incidentes disponibles"
          description="Registre primero un incidente para revisar recomendaciones y emitir decisiones."
        />
      )}

      {!loadingList && !listError && incidents.length > 0 && (
        <>
          <Card>
            <Select
              label="Seleccionar incidente"
              value={selectedId}
              onChange={(e) => handleSelectChange(e.target.value)}
              options={incidents.map((inc) => ({
                value: String(inc.id),
                label: `#${inc.id} · ${inc.tipo} — ${inc.activo_nombre} (${inc.clasificacion_riesgo} · ${inc.estado})`,
              }))}
            />
          </Card>

          {loadingDetail && <Spinner label="Cargando recomendación e historial..." />}

          {!loadingDetail && detailError && (
            <ErrorState
              message={detailError}
              onRetry={() => loadIncidentDecisionData(selectedId)}
            />
          )}

          {!loadingDetail && !detailError && incidentDetail && (
            <>
              <div className="grid-2">
                <DecisionPanel incident={incidentDetail} />

                <RoleGate
                  allowedRoles={['Comandante']}
                  fallback={
                    <Card title="Registro de decisión">
                      <div className="banner banner-info">
                        <Info size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
                        <span>
                          Solo el <strong>Comandante de Crisis</strong> puede emitir y
                          registrar la decisión final sobre este incidente.
                        </span>
                      </div>
                    </Card>
                  }
                >
                  <DecisionForm
                    submitting={submitting}
                    onSubmit={handleDecisionSubmit}
                  />
                </RoleGate>
              </div>

              <DecisionHistory decisions={decisions} />
            </>
          )}
        </>
      )}
    </>
  );
}
