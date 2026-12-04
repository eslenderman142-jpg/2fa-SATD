import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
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
import { showSuccessToast } from '../components/ui/Toast';
import { apiFetch } from '../lib/api';
import { formatDateTime, validateMinLength, validateRequired } from '../lib/validators';
import { ManagedUser, Role } from '../types';

export function UsuariosPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<ManagedUser | null>(null);

  const [nombreCompleto, setNombreCompleto] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rolId, setRolId] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    nombre_completo?: string;
    username?: string;
    password?: string;
    rol_id?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersData, rolesData] = await Promise.all([
        apiFetch<ManagedUser[]>('/usuarios'),
        apiFetch<Role[]>('/usuarios/roles'),
      ]);
      setUsers(usersData);
      setRoles(rolesData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudieron cargar los usuarios.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingUser(null);
    setNombreCompleto('');
    setUsername('');
    setPassword('');
    setRolId(roles[0] ? String(roles[0].id) : '');
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEditModal = (target: ManagedUser) => {
    setEditingUser(target);
    setNombreCompleto(target.nombre_completo);
    setUsername(target.username);
    setPassword('');
    setRolId(String(target.rol_id));
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = {
      nombre_completo:
        validateRequired(nombreCompleto, 'nombre completo') ??
        validateMinLength(
          nombreCompleto,
          3,
          'El nombre completo debe tener al menos 3 caracteres.',
        ),
      username:
        validateRequired(username, 'usuario') ??
        validateMinLength(username, 3, 'El usuario debe tener al menos 3 caracteres.'),
      rol_id: validateRequired(rolId, 'rol'),
      password: editingUser
        ? password.length > 0
          ? validateMinLength(
              password,
              8,
              'La contraseña debe tener al menos 8 caracteres.',
            )
          : undefined
        : validateRequired(password, 'contraseña') ??
          validateMinLength(
            password,
            8,
            'La contraseña debe tener al menos 8 caracteres.',
          ),
    };
    setFieldErrors(nextErrors);

    if (
      nextErrors.nombre_completo ||
      nextErrors.username ||
      nextErrors.rol_id ||
      nextErrors.password
    ) {
      return;
    }

    setSubmitting(true);
    try {
      if (editingUser) {
        const body: Record<string, unknown> = {
          nombre_completo: nombreCompleto.trim(),
          username: username.trim(),
          rol_id: Number(rolId),
        };
        if (password) {
          body.password = password;
        }
        await apiFetch<ManagedUser>(`/usuarios/${editingUser.id}`, {
          method: 'PUT',
          body: JSON.stringify(body),
        });
        showSuccessToast('Usuario actualizado correctamente.');
      } else {
        await apiFetch<ManagedUser>('/usuarios', {
          method: 'POST',
          body: JSON.stringify({
            nombre_completo: nombreCompleto.trim(),
            username: username.trim(),
            password,
            rol_id: Number(rolId),
          }),
        });
        showSuccessToast('Usuario creado correctamente.');
      }
      setModalOpen(false);
      await loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingUser) return;
    setDeleting(true);
    try {
      await apiFetch<void>(`/usuarios/${deletingUser.id}`, {
        method: 'DELETE',
      });
      showSuccessToast('Usuario eliminado correctamente.');
      setDeletingUser(null);
      await loadData();
    } catch {
      setDeletingUser(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns: TableColumn<ManagedUser>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (row) => <strong>#{row.id}</strong>,
    },
    {
      key: 'nombre_completo',
      header: 'Nombre completo',
      render: (row) => row.nombre_completo,
    },
    {
      key: 'username',
      header: 'Usuario',
      render: (row) => <strong>{row.username}</strong>,
    },
    {
      key: 'rol',
      header: 'Rol',
      render: (row) => <Badge tone="info">{row.rol_nombre}</Badge>,
    },
    {
      key: 'creado_en',
      header: 'Fecha de registro',
      render: (row) => formatDateTime(row.creado_en),
    },
    {
      key: 'acciones',
      header: 'Acciones',
      render: (row) => (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <Button variant="ghost" size="sm" onClick={() => openEditModal(row)}>
            <Pencil size={14} aria-hidden="true" />
            <span>Editar</span>
          </Button>
          <Button variant="danger" size="sm" onClick={() => setDeletingUser(row)}>
            <Trash2 size={14} aria-hidden="true" />
            <span>Eliminar</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Administración de Usuarios"
        subtitle="Gestión de cuentas, roles operativos y credenciales cifradas con bcrypt"
        action={
          <Button onClick={openCreateModal}>
            <Plus size={16} aria-hidden="true" />
            <span>Nuevo usuario</span>
          </Button>
        }
      />

      <Card title="Usuarios registrados">
        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Skeleton height={42} />
            <Skeleton height={42} />
            <Skeleton height={42} />
          </div>
        )}

        {!loading && error && <ErrorState message={error} onRetry={loadData} />}

        {!loading && !error && users.length === 0 && (
          <EmptyState title="No existen usuarios registrados." />
        )}

        {!loading && !error && users.length > 0 && (
          <>
            <div className="table-desktop-only">
              <Table columns={columns} data={users} rowKey={(row) => row.id} />
            </div>
            <div className="mobile-card-list">
              {users.map((row) => (
                <article key={row.id} className="mobile-incident-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <strong>{row.nombre_completo}</strong>
                    <Badge tone="info">{row.rol_nombre}</Badge>
                  </div>
                  <div style={{ fontSize: '13px', color: '#475569' }}>
                    Usuario: <strong>{row.username}</strong> · {formatDateTime(row.creado_en)}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Button variant="ghost" size="sm" onClick={() => openEditModal(row)}>
                      <Pencil size={14} aria-hidden="true" />
                      <span>Editar</span>
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setDeletingUser(row)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      <span>Eliminar</span>
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </Card>

      <Modal
        open={modalOpen}
        title={editingUser ? `Editar usuario ${editingUser.username}` : 'Nuevo usuario'}
        onClose={() => {
          if (!submitting) setModalOpen(false);
        }}
      >
        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input
            label="Nombre completo"
            placeholder="Ej. Analista de Seguridad"
            value={nombreCompleto}
            error={fieldErrors.nombre_completo}
            onChange={(e) => setNombreCompleto(e.target.value)}
          />

          <Input
            label="Nombre de usuario"
            placeholder="Ej. operador1"
            value={username}
            error={fieldErrors.username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <Select
            label="Rol asignado"
            placeholder="Seleccione un rol..."
            options={roles.map((r) => ({ value: String(r.id), label: r.nombre }))}
            value={rolId}
            error={fieldErrors.rol_id}
            onChange={(e) => setRolId(e.target.value)}
          />

          <Input
            label={editingUser ? 'Nueva contraseña (opcional)' : 'Contraseña'}
            type="password"
            placeholder={
              editingUser
                ? 'Deje en blanco para mantener la contraseña actual'
                : 'Mínimo 8 caracteres'
            }
            value={password}
            error={fieldErrors.password}
            helper="Mínimo 8 caracteres."
            onChange={(e) => setPassword(e.target.value)}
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
              Guardar usuario
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deletingUser)}
        title="Confirmar eliminación de usuario"
        onClose={() => {
          if (!deleting) setDeletingUser(null);
        }}
      >
        <p style={{ marginTop: 0 }}>
          ¿Está seguro de eliminar al usuario <strong>{deletingUser?.username}</strong>?
        </p>
        <div className="modal-footer">
          <Button
            variant="ghost"
            onClick={() => setDeletingUser(null)}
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
            Eliminar usuario
          </Button>
        </div>
      </Modal>
    </>
  );
}
