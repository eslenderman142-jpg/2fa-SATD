import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { RoleGate } from '../components/guards/RoleGate';
import {
  IncidentFilterState,
  IncidentFilters,
} from '../components/incidents/IncidentFilters';
import { IncidentForm } from '../components/incidents/IncidentForm';
import { IncidentTable } from '../components/incidents/IncidentTable';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ErrorState } from '../components/ui/ErrorState';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { Skeleton } from '../components/ui/Skeleton';
import { Spinner } from '../components/ui/Spinner';
import { showSuccessToast } from '../components/ui/Toast';
import { apiFetch } from '../lib/api';
import {
  CriticalAsset,
  Incident,
  IncidentStatus,
  IncidentType,
} from '../types';

export function IncidentesPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [assets, setAssets] = useState<CriticalAsset[]>([]);
  const [filters, setFilters] = useState<IncidentFilterState>({
    tipo: '',
    estado: '',
    clasificacion_riesgo: '',
  });
  const [loading, setLoading] = useState(true);
  const [filtering, setFiltering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingIncident, setEditingIncident] = useState<Incident | null>(null);
  const [deletingIncident, setDeletingIncident] = useState<Incident | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadAssets = useCallback(async () => {
    try {
      const list = await apiFetch<CriticalAsset[]>('/activos');
      setAssets(list);
    } catch {
      // El toast de error ya se muestra en apiFetch
    }
  }, []);

  const loadIncidents = useCallback(
    async (activeFilters: IncidentFilterState, initial = false) => {
      if (initial) {
        setLoading(true);
      } else {
        setFiltering(true);
      }
      setError(null);

      try {
        const params = new URLSearchParams();
        if (activeFilters.tipo) params.set('tipo', activeFilters.tipo);
        if (activeFilters.estado) params.set('estado', activeFilters.estado);
        if (activeFilters.clasificacion_riesgo) {
          params.set('clasificacion_riesgo', activeFilters.clasificacion_riesgo);
        }
        const query = params.toString();
        const data = await apiFetch<Incident[]>(
          `/incidentes${query ? `?${query}` : ''}`,
        );
        setIncidents(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudieron cargar los incidentes.');
      } finally {
        setLoading(false);
        setFiltering(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadAssets();
    void loadIncidents(filters, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterChange = (next: IncidentFilterState) => {
    setFilters(next);
    void loadIncidents(next, false);
  };

  const handleCreate = async (values: {
    tipo: IncidentType;
    activo_critico_id: number;
    probabilidad: number;
    impacto: number;
    descripcion: string;
  }) => {
    setSubmitting(true);
    try {
      await apiFetch<Incident>('/incidentes', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      showSuccessToast('Incidente registrado correctamente.');
      setShowCreateForm(false);
      await loadIncidents(filters, false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (values: {
    tipo: IncidentType;
    activo_critico_id: number;
    probabilidad: number;
    impacto: number;
    descripcion: string;
    estado?: IncidentStatus;
  }) => {
    if (!editingIncident) return;
    setSubmitting(true);
    try {
      await apiFetch<Incident>(`/incidentes/${editingIncident.id}`, {
        method: 'PUT',
        body: JSON.stringify(values),
      });
      showSuccessToast('Incidente actualizado correctamente.');
      setEditingIncident(null);
      await loadIncidents(filters, false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingIncident) return;
    setDeleting(true);
    try {
      await apiFetch<void>(`/incidentes/${deletingIncident.id}`, {
        method: 'DELETE',
      });
      showSuccessToast('Incidente eliminado correctamente.');
      setDeletingIncident(null);
      await loadIncidents(filters, false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Gestión de Incidentes"
        subtitle="Registro, evaluación automática de riesgo (Probabilidad × Impacto) y seguimiento operativo"
        action={
          <RoleGate allowedRoles={['Administrador', 'Analista']}>
            <Button onClick={() => setShowCreateForm((prev) => !prev)}>
              <Plus size={16} aria-hidden="true" />
              <span>{showCreateForm ? 'Ocultar formulario' : 'Registrar incidente'}</span>
            </Button>
          </RoleGate>
        }
      />

      <RoleGate allowedRoles={['Administrador', 'Analista']}>
        {showCreateForm && (
          <Card title="Nuevo incidente de ciberseguridad">
            <IncidentForm
              assets={assets}
              submitting={submitting}
              onSubmit={handleCreate}
              onCancel={() => setShowCreateForm(false)}
            />
          </Card>
        )}
      </RoleGate>

      <Card title="Filtros de búsqueda">
        <IncidentFilters
          filters={filters}
          totalResults={incidents.length}
          loading={filtering}
          onChange={handleFilterChange}
        />
      </Card>

      <Card title="Listado de incidentes">
        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Skeleton height={42} />
            <Skeleton height={42} />
            <Skeleton height={42} />
          </div>
        )}

        {!loading && filtering && <Spinner label="Filtrando incidentes..." />}

        {!loading && !filtering && error && (
          <ErrorState message={error} onRetry={() => loadIncidents(filters, true)} />
        )}

        {!loading && !filtering && !error && (
          <IncidentTable
            incidents={incidents}
            onEdit={(inc) => setEditingIncident(inc)}
            onDeleteRequest={(inc) => setDeletingIncident(inc)}
          />
        )}
      </Card>

      <Modal
        open={Boolean(editingIncident)}
        title={editingIncident ? `Editar incidente #${editingIncident.id}` : 'Editar incidente'}
        onClose={() => {
          if (!submitting) setEditingIncident(null);
        }}
      >
        {editingIncident && (
          <IncidentForm
            assets={assets}
            initialIncident={editingIncident}
            submitting={submitting}
            onSubmit={handleUpdate}
            onCancel={() => setEditingIncident(null)}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(deletingIncident)}
        title="Confirmar eliminación"
        onClose={() => {
          if (!deleting) setDeletingIncident(null);
        }}
      >
        <p style={{ marginTop: 0 }}>
          ¿Está seguro de eliminar el incidente{' '}
          <strong>#{deletingIncident?.id}</strong> ({deletingIncident?.tipo})? Esta acción
          quedará registrada en la bitácora.
        </p>
        <div className="modal-footer">
          <Button
            variant="ghost"
            onClick={() => setDeletingIncident(null)}
            disabled={deleting}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            onClick={handleDeleteConfirm}
            loading={deleting}
            loadingText="Eliminando..."
          >
            Eliminar incidente
          </Button>
        </div>
      </Modal>
    </>
  );
}
