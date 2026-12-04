import { HttpError } from '../http';
import { AssetModel, AssetRow } from '../models';
import { BitacoraService } from './bitacora.service';

export const SECTORES_CRITICOS = [
  'Energía',
  'Banca',
  'Telecomunicaciones',
  'Hidrocarburos',
  'Salud',
] as const;

export const ActivosService = {
  async listar(): Promise<AssetRow[]> {
    return AssetModel.findAll();
  },

  async obtenerPorId(id: number): Promise<AssetRow> {
    const asset = await AssetModel.findById(id);
    if (!asset) {
      throw new HttpError(404, 'Activo crítico no encontrado.');
    }
    return asset;
  },

  async crear(
    body: {
      sector?: unknown;
      nombre?: unknown;
      descripcion?: unknown;
      estado?: unknown;
    },
    userId: number,
  ): Promise<AssetRow> {
    const sector = typeof body.sector === 'string' ? body.sector.trim() : '';
    if (!SECTORES_CRITICOS.includes(sector as (typeof SECTORES_CRITICOS)[number])) {
      throw new HttpError(400, 'Debe seleccionar un sector crítico válido.');
    }

    const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : '';
    if (nombre.length < 3) {
      throw new HttpError(400, 'El nombre del activo debe tener al menos 3 caracteres.');
    }

    const descripcion = typeof body.descripcion === 'string' ? body.descripcion.trim() : '';
    if (descripcion.length < 5) {
      throw new HttpError(400, 'La descripción del activo es obligatoria.');
    }

    const estado =
      typeof body.estado === 'string' && body.estado.trim() ? body.estado.trim() : 'Activo';

    const newId = await AssetModel.create({ sector, nombre, descripcion, estado });

    await BitacoraService.registrarEvento({
      usuarioId: userId,
      accion: 'ACTIVO_CREADO',
      detalle: `Activo crítico #${newId} '${nombre}' (${sector}) registrado.`,
    });

    const created = await AssetModel.findById(newId);
    if (!created) {
      throw new HttpError(500, 'Error interno del servidor.');
    }
    return created;
  },

  async actualizar(
    id: number,
    body: {
      sector?: unknown;
      nombre?: unknown;
      descripcion?: unknown;
      estado?: unknown;
    },
    userId: number,
  ): Promise<AssetRow> {
    const existing = await AssetModel.findById(id);
    if (!existing) {
      throw new HttpError(404, 'Activo crítico no encontrado.');
    }

    const payload: {
      sector?: string;
      nombre?: string;
      descripcion?: string;
      estado?: string;
    } = {};

    if (body.sector !== undefined) {
      const sector = typeof body.sector === 'string' ? body.sector.trim() : '';
      if (!SECTORES_CRITICOS.includes(sector as (typeof SECTORES_CRITICOS)[number])) {
        throw new HttpError(400, 'Debe seleccionar un sector crítico válido.');
      }
      payload.sector = sector;
    }

    if (body.nombre !== undefined) {
      const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : '';
      if (nombre.length < 3) {
        throw new HttpError(400, 'El nombre del activo debe tener al menos 3 caracteres.');
      }
      payload.nombre = nombre;
    }

    if (body.descripcion !== undefined) {
      const descripcion = typeof body.descripcion === 'string' ? body.descripcion.trim() : '';
      if (descripcion.length < 5) {
        throw new HttpError(400, 'La descripción del activo es obligatoria.');
      }
      payload.descripcion = descripcion;
    }

    if (body.estado !== undefined) {
      const estado = typeof body.estado === 'string' ? body.estado.trim() : '';
      if (!estado) {
        throw new HttpError(400, 'El estado del activo no puede estar vacío.');
      }
      payload.estado = estado;
    }

    if (Object.keys(payload).length === 0) {
      throw new HttpError(400, 'No se enviaron campos para actualizar.');
    }

    await AssetModel.update(id, payload);

    await BitacoraService.registrarEvento({
      usuarioId: userId,
      accion: 'ACTIVO_ACTUALIZADO',
      detalle: `Activo crítico #${id} '${payload.nombre ?? existing.nombre}' actualizado.`,
    });

    const updated = await AssetModel.findById(id);
    if (!updated) {
      throw new HttpError(404, 'Activo crítico no encontrado.');
    }
    return updated;
  },

  async eliminar(id: number, userId: number): Promise<void> {
    const existing = await AssetModel.findById(id);
    if (!existing) {
      throw new HttpError(404, 'Activo crítico no encontrado.');
    }

    const associatedCount = await AssetModel.countAssociatedIncidents(id);
    if (associatedCount > 0) {
      throw new HttpError(
        400,
        'No se puede eliminar el activo porque tiene incidentes asociados.',
      );
    }

    await AssetModel.remove(id);

    await BitacoraService.registrarEvento({
      usuarioId: userId,
      accion: 'ACTIVO_ELIMINADO',
      detalle: `Activo crítico #${id} '${existing.nombre}' (${existing.sector}) eliminado.`,
    });
  },
};
