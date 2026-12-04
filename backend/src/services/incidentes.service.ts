import { HttpError } from '../http';
import { AssetModel, IncidentModel, IncidentRow } from '../models';
import { BitacoraService } from './bitacora.service';
import { generarRecomendaciones, RecomendacionResultado } from './recomendaciones.service';
import { evaluarRiesgo } from './riesgo.service';

export const TIPOS_INCIDENTE = [
  'ransomware',
  'DDoS',
  'phishing',
  'intrusión SCADA',
  'desinformación',
] as const;

export const ESTADOS_INCIDENTE = ['Registrado', 'En Mitigación', 'Resuelto'] as const;
export const CLASIFICACIONES_RIESGO = ['Bajo', 'Medio', 'Alto', 'Crítico'] as const;

export interface IncidenteConRecomendacion extends IncidentRow {
  recomendacion: RecomendacionResultado;
}

export const IncidentesService = {
  async listar(filters: {
    tipo?: string;
    estado?: string;
    clasificacion_riesgo?: string;
  }): Promise<IncidentRow[]> {
    if (filters.tipo && !TIPOS_INCIDENTE.includes(filters.tipo as (typeof TIPOS_INCIDENTE)[number])) {
      throw new HttpError(400, 'Tipo de incidente inválido para filtrado.');
    }
    if (
      filters.estado &&
      !ESTADOS_INCIDENTE.includes(filters.estado as (typeof ESTADOS_INCIDENTE)[number])
    ) {
      throw new HttpError(400, 'Estado de incidente inválido para filtrado.');
    }
    if (
      filters.clasificacion_riesgo &&
      !CLASIFICACIONES_RIESGO.includes(
        filters.clasificacion_riesgo as (typeof CLASIFICACIONES_RIESGO)[number],
      )
    ) {
      throw new HttpError(400, 'Clasificación de riesgo inválida para filtrado.');
    }

    return IncidentModel.findAll(filters);
  },

  async obtenerPorId(id: number): Promise<IncidenteConRecomendacion> {
    const incident = await IncidentModel.findById(id);
    if (!incident) {
      throw new HttpError(404, 'Incidente no encontrado.');
    }

    const recomendacion = generarRecomendaciones(incident.tipo, incident.clasificacion_riesgo);
    return {
      ...incident,
      recomendacion,
    };
  },

  async crear(
    body: {
      tipo?: unknown;
      activo_critico_id?: unknown;
      descripcion?: unknown;
      probabilidad?: unknown;
      impacto?: unknown;
      estado?: unknown;
    },
    userId: number,
  ): Promise<IncidentRow> {
    const tipo = typeof body.tipo === 'string' ? body.tipo.trim() : '';
    if (!TIPOS_INCIDENTE.includes(tipo as (typeof TIPOS_INCIDENTE)[number])) {
      throw new HttpError(400, 'Debe seleccionar un tipo de incidente válido.');
    }

    const activoId = Number(body.activo_critico_id);
    if (!Number.isInteger(activoId) || activoId <= 0) {
      throw new HttpError(400, 'Debe seleccionar un activo crítico válido.');
    }

    const asset = await AssetModel.findById(activoId);
    if (!asset) {
      throw new HttpError(404, 'El activo crítico seleccionado no existe.');
    }

    const descripcion = typeof body.descripcion === 'string' ? body.descripcion.trim() : '';
    if (descripcion.length < 10) {
      throw new HttpError(400, 'La descripción del incidente debe tener al menos 10 caracteres.');
    }

    const riesgo = evaluarRiesgo(body.probabilidad, body.impacto);

    const estado =
      body.estado !== undefined && body.estado !== ''
        ? String(body.estado).trim()
        : 'Registrado';

    if (!ESTADOS_INCIDENTE.includes(estado as (typeof ESTADOS_INCIDENTE)[number])) {
      throw new HttpError(400, 'El estado del incidente no es válido.');
    }

    const newId = await IncidentModel.create({
      tipo,
      activo_critico_id: activoId,
      descripcion,
      probabilidad: riesgo.probabilidad,
      impacto: riesgo.impacto,
      nivel_riesgo: riesgo.nivel_riesgo,
      clasificacion_riesgo: riesgo.clasificacion_riesgo,
      estado,
    });

    await BitacoraService.registrarEvento({
      usuarioId: userId,
      incidenteId: newId,
      accion: 'INCIDENTE_CREADO',
      detalle: `Incidente #${newId} (${tipo}) registrado en ${asset.nombre} con riesgo ${riesgo.nivel_riesgo} (${riesgo.clasificacion_riesgo}).`,
    });

    const created = await IncidentModel.findById(newId);
    if (!created) {
      throw new HttpError(500, 'Error interno del servidor.');
    }
    return created;
  },

  async actualizar(
    id: number,
    body: {
      tipo?: unknown;
      activo_critico_id?: unknown;
      descripcion?: unknown;
      probabilidad?: unknown;
      impacto?: unknown;
      estado?: unknown;
    },
    userId: number,
  ): Promise<IncidentRow> {
    const existing = await IncidentModel.findById(id);
    if (!existing) {
      throw new HttpError(404, 'Incidente no encontrado.');
    }

    const updatePayload: {
      tipo?: string;
      activo_critico_id?: number;
      descripcion?: string;
      probabilidad?: number;
      impacto?: number;
      nivel_riesgo?: number;
      clasificacion_riesgo?: string;
      estado?: string;
    } = {};

    if (body.tipo !== undefined) {
      const tipo = typeof body.tipo === 'string' ? body.tipo.trim() : '';
      if (!TIPOS_INCIDENTE.includes(tipo as (typeof TIPOS_INCIDENTE)[number])) {
        throw new HttpError(400, 'Debe seleccionar un tipo de incidente válido.');
      }
      updatePayload.tipo = tipo;
    }

    if (body.activo_critico_id !== undefined) {
      const activoId = Number(body.activo_critico_id);
      if (!Number.isInteger(activoId) || activoId <= 0) {
        throw new HttpError(400, 'Debe seleccionar un activo crítico válido.');
      }
      const asset = await AssetModel.findById(activoId);
      if (!asset) {
        throw new HttpError(404, 'El activo crítico seleccionado no existe.');
      }
      updatePayload.activo_critico_id = activoId;
    }

    if (body.descripcion !== undefined) {
      const descripcion = typeof body.descripcion === 'string' ? body.descripcion.trim() : '';
      if (descripcion.length < 10) {
        throw new HttpError(400, 'La descripción del incidente debe tener al menos 10 caracteres.');
      }
      updatePayload.descripcion = descripcion;
    }

    if (body.estado !== undefined) {
      const estado = typeof body.estado === 'string' ? body.estado.trim() : '';
      if (!ESTADOS_INCIDENTE.includes(estado as (typeof ESTADOS_INCIDENTE)[number])) {
        throw new HttpError(400, 'El estado del incidente no es válido.');
      }
      updatePayload.estado = estado;
    }

    const nextProbabilidad =
      body.probabilidad !== undefined ? body.probabilidad : existing.probabilidad;
    const nextImpacto = body.impacto !== undefined ? body.impacto : existing.impacto;

    const riesgo = evaluarRiesgo(nextProbabilidad, nextImpacto);
    updatePayload.probabilidad = riesgo.probabilidad;
    updatePayload.impacto = riesgo.impacto;
    updatePayload.nivel_riesgo = riesgo.nivel_riesgo;
    updatePayload.clasificacion_riesgo = riesgo.clasificacion_riesgo;

    await IncidentModel.update(id, updatePayload);

    await BitacoraService.registrarEvento({
      usuarioId: userId,
      incidenteId: id,
      accion: 'INCIDENTE_ACTUALIZADO',
      detalle: `Incidente #${id} actualizado. Riesgo recalculado: ${riesgo.nivel_riesgo} (${riesgo.clasificacion_riesgo}), estado: ${updatePayload.estado ?? existing.estado}.`,
    });

    const updated = await IncidentModel.findById(id);
    if (!updated) {
      throw new HttpError(404, 'Incidente no encontrado.');
    }
    return updated;
  },

  async eliminar(id: number, userId: number): Promise<void> {
    const existing = await IncidentModel.findById(id);
    if (!existing) {
      throw new HttpError(404, 'Incidente no encontrado.');
    }

    await IncidentModel.remove(id);

    await BitacoraService.registrarEvento({
      usuarioId: userId,
      incidenteId: null,
      accion: 'INCIDENTE_ELIMINADO',
      detalle: `Incidente #${id} (${existing.tipo} en ${existing.activo_nombre}) eliminado del registro.`,
    });
  },
};
