import bcrypt from 'bcryptjs';
import { HttpError } from '../http';
import { PublicUserRow, RoleModel, RoleRow, UserModel } from '../models';
import { BitacoraService } from './bitacora.service';

export const UsuariosService = {
  async listar(): Promise<PublicUserRow[]> {
    return UserModel.findAllWithRole();
  },

  async listarRoles(): Promise<RoleRow[]> {
    return RoleModel.findAll();
  },

  async crear(
    body: {
      nombre_completo?: unknown;
      username?: unknown;
      password?: unknown;
      rol_id?: unknown;
    },
    actorUserId: number,
  ): Promise<PublicUserRow> {
    const nombreCompleto =
      typeof body.nombre_completo === 'string' ? body.nombre_completo.trim() : '';
    if (nombreCompleto.length < 3) {
      throw new HttpError(400, 'El nombre completo debe tener al menos 3 caracteres.');
    }

    const username = typeof body.username === 'string' ? body.username.trim() : '';
    if (username.length < 3) {
      throw new HttpError(400, 'El nombre de usuario debe tener al menos 3 caracteres.');
    }

    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8) {
      throw new HttpError(400, 'La contraseña debe tener al menos 8 caracteres.');
    }

    const rolId = Number(body.rol_id);
    if (!Number.isInteger(rolId) || rolId <= 0) {
      throw new HttpError(400, 'Debe seleccionar un rol válido.');
    }

    const role = await RoleModel.findById(rolId);
    if (!role) {
      throw new HttpError(400, 'El rol especificado no existe.');
    }

    const existingUsername = await UserModel.findByUsernameWithRole(username);
    if (existingUsername) {
      throw new HttpError(409, 'El nombre de usuario ya está en uso.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newId = await UserModel.create({
      nombre_completo: nombreCompleto,
      username,
      password_hash: passwordHash,
      rol_id: rolId,
    });

    await BitacoraService.registrarEvento({
      usuarioId: actorUserId,
      accion: 'USUARIO_CREADO',
      detalle: `Usuario '${username}' creado con rol ${role.nombre}.`,
    });

    const created = await UserModel.findByIdWithRole(newId);
    if (!created) {
      throw new HttpError(500, 'Error interno del servidor.');
    }
    return created;
  },

  async actualizar(
    id: number,
    body: {
      nombre_completo?: unknown;
      username?: unknown;
      password?: unknown;
      rol_id?: unknown;
    },
    actorUserId: number,
  ): Promise<PublicUserRow> {
    const existing = await UserModel.findByIdWithRole(id);
    if (!existing) {
      throw new HttpError(404, 'Usuario no encontrado.');
    }

    const payload: {
      nombre_completo?: string;
      username?: string;
      password_hash?: string;
      rol_id?: number;
    } = {};

    if (body.nombre_completo !== undefined) {
      const nombreCompleto =
        typeof body.nombre_completo === 'string' ? body.nombre_completo.trim() : '';
      if (nombreCompleto.length < 3) {
        throw new HttpError(400, 'El nombre completo debe tener al menos 3 caracteres.');
      }
      payload.nombre_completo = nombreCompleto;
    }

    if (body.username !== undefined) {
      const username = typeof body.username === 'string' ? body.username.trim() : '';
      if (username.length < 3) {
        throw new HttpError(400, 'El nombre de usuario debe tener al menos 3 caracteres.');
      }
      if (username !== existing.username) {
        const duplicate = await UserModel.findByUsernameWithRole(username);
        if (duplicate) {
          throw new HttpError(409, 'El nombre de usuario ya está en uso.');
        }
      }
      payload.username = username;
    }

    if (body.password !== undefined && body.password !== '') {
      const password = typeof body.password === 'string' ? body.password : '';
      if (password.length < 8) {
        throw new HttpError(400, 'La contraseña debe tener al menos 8 caracteres.');
      }
      payload.password_hash = await bcrypt.hash(password, 10);
    }

    if (body.rol_id !== undefined) {
      const rolId = Number(body.rol_id);
      if (!Number.isInteger(rolId) || rolId <= 0) {
        throw new HttpError(400, 'Debe seleccionar un rol válido.');
      }
      const role = await RoleModel.findById(rolId);
      if (!role) {
        throw new HttpError(400, 'El rol especificado no existe.');
      }
      payload.rol_id = rolId;
    }

    if (Object.keys(payload).length === 0) {
      throw new HttpError(400, 'No se enviaron campos para actualizar.');
    }

    await UserModel.update(id, payload);

    await BitacoraService.registrarEvento({
      usuarioId: actorUserId,
      accion: 'USUARIO_ACTUALIZADO',
      detalle: `Usuario #${id} '${payload.username ?? existing.username}' actualizado.`,
    });

    const updated = await UserModel.findByIdWithRole(id);
    if (!updated) {
      throw new HttpError(404, 'Usuario no encontrado.');
    }
    return updated;
  },

  async eliminar(id: number, actorUserId: number): Promise<void> {
    if (id === actorUserId) {
      throw new HttpError(400, 'No puede eliminar su propio usuario en sesión.');
    }

    const existing = await UserModel.findByIdWithRole(id);
    if (!existing) {
      throw new HttpError(404, 'Usuario no encontrado.');
    }

    await UserModel.remove(id);

    await BitacoraService.registrarEvento({
      usuarioId: actorUserId,
      accion: 'USUARIO_ELIMINADO',
      detalle: `Usuario #${id} '${existing.username}' eliminado.`,
    });
  },
};
