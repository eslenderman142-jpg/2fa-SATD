import { HttpError } from '../http';
import { DecisionModel, DecisionRow, IncidentModel } from '../models';
import { BitacoraService } from './bitacora.service';
import { generarRecomendaciones } from './recomendaciones.service';

export const DecisionesService = {
  async listarPorIncidente(incidenteIdRaw: unknown): Promise<DecisionRow[]> {
    const incidenteId = Number(incidenteIdRaw);
    if (!Number.isInteger(incidenteId) || incidenteId <= 0) {
      throw new HttpError(400, 'Debe especificar un identificador de incidente válido.');
    }

    const incident = await IncidentModel.findById(incidenteId);
    if (!incident) {
      throw new HttpError(404, 'Incidente no encontrado.');
    }

    return DecisionModel.findByIncidentId(incidenteId);
  },

  async registrar(
    body: {
      incidente_id?: unknown;
      decision_final?: unknown;
      justificacion?: unknown;
    },
    userId: number,
  ): Promise<DecisionRow> {
    const incidenteId = Number(body.incidente_id);
    if (!Number.isInteger(incidenteId) || incidenteId <= 0) {
      throw new HttpError(400, 'Debe seleccionar un incidente válido.');
    }

    const incident = await IncidentModel.findById(incidenteId);
    if (!incident) {
      throw new HttpError(404, 'Incidente no encontrado.');
    }

    const decisionFinal =
      typeof body.decision_final === 'string' ? body.decision_final.trim() : '';
    if (!decisionFinal) {
      throw new HttpError(400, 'La decisión final es obligatoria.');
    }

    const justificacion =
      typeof body.justificacion === 'string' ? body.justificacion.trim() : '';
    if (justificacion.length < 20) {
      throw new HttpError(400, 'La justificación debe tener al menos 20 caracteres.');
    }

    const recomendacion = generarRecomendaciones(incident.tipo, incident.clasificacion_riesgo);

    const newId = await DecisionModel.create({
      incidente_id: incidenteId,
      usuario_id: userId,
      accion_recomendada: recomendacion.accion_recomendada,
      decision_final: decisionFinal,
      justificacion,
    });

    if (incident.estado !== 'Resuelto') {
      await IncidentModel.update(incidenteId, { estado: 'En Mitigación' });
    }

    await BitacoraService.registrarEvento({
      usuarioId: userId,
      incidenteId,
      accion: 'DECISION_REGISTRADA',
      detalle: `Decisión registrada sobre incidente #${incidenteId}: '${decisionFinal}'.`,
    });

    const decisions = await DecisionModel.findByIncidentId(incidenteId);
    const created = decisions.find((item) => item.id === newId);
    if (!created) {
      throw new HttpError(500, 'Error interno del servidor.');
    }
    return created;
  },
};
