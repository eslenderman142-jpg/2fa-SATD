import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { RoleGate } from '../components/guards/RoleGate';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { Select } from '../components/ui/Select';
import { Skeleton } from '../components/ui/Skeleton';
import { Table, TableColumn } from '../components/ui/Table';
import { Textarea } from '../components/ui/Textarea';
import { showSuccessToast } from '../components/ui/Toast';
import { apiFetch } from '../lib/api';
import { validateMinLength, validateRequired } from '../lib/validators';
import { CriticalAsset, CriticalSector } from '../types';

const SECTOR_OPTIONS: Array<{ value: CriticalSector; label: string }> = [
  { value: 'Energía', label: 'Energía' },
  { value: 'Banca', label: 'Banca' },
  { value: 'Telecomunicaciones', label: 'Telecomunicaciones' },
  { value: 'Hidrocarburos', label: 'Hidrocarburos' },
  { value: 'Salud', label: 'Salud' },
];

const ASSET_STATUS_OPTIONS = [
  { value: 'Activo', label: 'Activo' },
  { value: 'Degradado', label: 'Degradado' },
  { value: 'En Mantenimiento', label: 'En Mantenimiento' },
  { value: 'Inactivo', label: 'Inactivo' },
];

export function ActivosPage() {
  const [assets, setAssets] = useState<CriticalAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<CriticalAsset | null>(null);
  const [deletingAsset, setDeletingAsset] = useState<CriticalAsset | null>(null);

  const [sector, setSector] = useState<CriticalSector | ''>('');
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [estado, setEstado] = useState('Activo');
  const [fieldErrors, setFieldErrors] = useState<{
    sector?: string;
    nombre?: string;
    descripcion?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadAssets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<CriticalAsset[]>('/activos');
      setAssets(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudieron cargar los activos críticos.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets]);

  const openCreateModal = () => {
    setEditingAsset(null);
    setSector('');
    setNombre('');
    setDescripcion('');
    setEstado('Activo');
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEditModal = (asset: CriticalAsset) => {
    setEditingAsset(asset);
    setSector(asset.sector);
    setNombre(asset.nombre);
    setDescripcion(asset.descripcion);
    setEstado(asset.estado);
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = {
      sector: validateRequired(sector, 'sector'),
      nombre:
        validateRequired(nombre, 'nombre') ??
        validateMinLength(nombre, 3, 'El nombre debe tener al menos 3 caracteres.'),
      descripcion:
        validateRequired(descripcion, 'descripción') ??
        validateMinLength(
          descripcion,
          5,
          'La descripción debe tener al menos 5 caracteres.',
        ),
    };
    setFieldErrors(nextErrors);

    if (nextErrors.sector || nextErrors.nombre || nextErrors.descripcion) {
      return;
    }

    setSubmitting(true);
    try {
      if (editingAsset) {
        await apiFetch<CriticalAsset>(`/activos/${editingAsset.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            sector,
            nombre: nombre.trim(),
            descripcion: descripcion.trim(),
            estado,
          }),
        });
        showSuccessToast('Activo crítico actualizado correctamente.');
      } else {
        await apiFetch<CriticalAsset>('/activos', {
          method: 'POST',
          body: JSON.stringify({
            sector,
            nombre: nombre.trim(),
            descripcion: descripcion.trim(),
            estado,
          }),
        });
        showSuccessToast('Activo crítico registrado correctamente.');
      }
      setModalOpen(false);
      await loadAssets();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingAsset) return;
    setDeleting(true);
    try {
      await apiFetch<void>(`/activos/${deletingAsset.id}`, {
        method: 'DELETE',
      });
      showSuccessToast('Activo crítico eliminado correctamente.');
      setDeletingAsset(null);
      await loadAssets();
    } catch {
      setDeletingAsset(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns: TableColumn<CriticalAsset>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (row) => <strong>#{row.id}</strong>,
    },
    {
      key: 'sector',
      header: 'Sector',
      render: (row) => <Badge tone="info">{row.sector}</Badge>,
    },
    {
      key: 'nombre',
      header: 'Nombre',
      render: (row) => <strong>{row.nombre}</strong>,
    },
    {
      key: 'descripcion',
      header: 'Descripción',
      render: (row) => row.descripcion,
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (row) => <Badge tone="neutral">{row.estado}</Badge>,
    },
    {
      key: 'acciones',
      header: 'Acciones',
      render: (row) => (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <RoleGate allowedRoles={['Administrador', 'Analista']}>
            <Button variant="ghost" size="sm" onClick={() => openEditModal(row)}>
              <Pencil size={14} aria-hidden="true" />
              <span>Editar</span>
            </Button>
          </RoleGate>
          <RoleGate allowedRoles={['Administrador']}>
            <Button variant="danger" size="sm" onClick={() => setDeletingAsset(row)}>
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
      <PageHeader
        title="Activos Críticos Nacionales"
        subtitle="Infraestructura esencial monitoreada por el Centro de Operaciones de Emergencia"
        action={
          <RoleGate allowedRoles={['Administrador']}>
            <Button onClick={openCreateModal}>
              <Plus size={16} aria-hidden="true" />
              <span>Nuevo activo</span>
            </Button>
          </RoleGate>
        }
      />

      <Card title="Inventario de activos críticos">
        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Skeleton height={42} />
            <Skeleton height={42} />
            <Skeleton height={42} />
          </div>
        )}

        {!loading && error && <ErrorState message={error} onRetry={loadAssets} />}

        {!loading && !error && assets.length === 0 && (
          <EmptyState
            title="No hay activos críticos registrados"
            description="Agregue activos críticos para asociarlos a incidentes de ciberseguridad."
          />
        )}

        {!loading && !error && assets.length > 0 && (
          <>
            <div className="table-desktop-only">
              <Table columns={columns} data={assets} rowKey={(row) => row.id} />
            </div>
            <div className="mobile-card-list">
              {assets.map((row) => (
                <article key={row.id} className="mobile-incident-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <strong>#{row.id} · {row.nombre}</strong>
                    <Badge tone="info">{row.sector}</Badge>
                  </div>
                  <div style={{ fontSize: '13px', color: '#475569' }}>{row.descripcion}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Badge tone="neutral">{row.estado}</Badge>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <RoleGate allowedRoles={['Administrador', 'Analista']}>
                        <Button variant="ghost" size="sm" onClick={() => openEditModal(row)}>
                          <Pencil size={14} aria-hidden="true" />
                          <span>Editar</span>
                        </Button>
                      </RoleGate>
                      <RoleGate allowedRoles={['Administrador']}>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setDeletingAsset(row)}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          <span>Eliminar</span>
                        </Button>
                      </RoleGate>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </Card>

      <Modal
        open={modalOpen}
        title={editingAsset ? `Editar activo #${editingAsset.id}` : 'Nuevo activo crítico'}
        onClose={() => {
          if (!submitting) setModalOpen(false);
        }}
      >
        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Select
            label="Sector"
            placeholder="Seleccione un sector..."
            options={SECTOR_OPTIONS}
            value={sector}
            error={fieldErrors.sector}
            onChange={(e) => setSector(e.target.value as CriticalSector | '')}
          />

          <Input
            label="Nombre del activo"
            placeholder="Ej. Red Eléctrica Nacional"
            value={nombre}
            error={fieldErrors.nombre}
            onChange={(e) => setNombre(e.target.value)}
          />

          <Textarea
            label="Descripción"
            placeholder="Describa la función crítica del activo..."
            value={descripcion}
            error={fieldErrors.descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
          />

          <Select
            label="Estado operativo"
            options={ASSET_STATUS_OPTIONS}
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
          />

          <div className="modal-footer">
            <Button
              variant="ghost"
              onClick={() => setModalOpen(false)}
              disabled={submitting}
            >
              Cancelar
            </Button>
            <Button type="submit" loading={submitting} loadingText="Guardando...">
              Guardar activo
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deletingAsset)}
        title="Confirmar eliminación de activo"
        onClose={() => {
          if (!deleting) setDeletingAsset(null);
        }}
      >
        <p style={{ marginTop: 0 }}>
          ¿Está seguro de eliminar el activo crítico{' '}
          <strong>{deletingAsset?.nombre}</strong>?
        </p>
        <div className="modal-footer">
          <Button
            variant="ghost"
            onClick={() => setDeletingAsset(null)}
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
            Eliminar activo
          </Button>
        </div>
      </Modal>
    </>
  );
}
