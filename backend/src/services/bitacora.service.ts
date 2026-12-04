import { HttpError } from '../http';
import { BitacoraModel, BitacoraRow } from '../models';

export type BitacoraAccion =
  | 'LOGIN_EXITOSO'
  | 'LOGIN_FALLIDO'
  | 'LOGOUT'
  | 'INCIDENTE_CREADO'
  | 'INCIDENTE_ACTUALIZADO'
  | 'INCIDENTE_ELIMINADO'
  | 'ACTIVO_CREADO'
  | 'ACTIVO_ACTUALIZADO'
  | 'ACTIVO_ELIMINADO'
  | 'DECISION_REGISTRADA'
  | 'USUARIO_CREADO'
  | 'USUARIO_ACTUALIZADO'
  | 'USUARIO_ELIMINADO';

export const BitacoraService = {
  async registrarEvento(params: {
    usuarioId: number | null;
    incidenteId?: number | null;
    accion: BitacoraAccion;
    detalle: string;
  }): Promise<void> {
    await BitacoraModel.create({
      usuario_id: params.usuarioId,
      incidente_id: params.incidenteId ?? null,
      accion: params.accion,
      detalle: params.detalle,
    });
  },

  async listar(rawLimit?: unknown): Promise<BitacoraRow[]> {
    let limit = 200;
    if (rawLimit !== undefined && rawLimit !== '') {
      const parsed = Number(rawLimit);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 1000) {
        throw new HttpError(400, 'El parámetro limit debe ser un entero entre 1 y 1000.');
      }
      limit = parsed;
    }

    return BitacoraModel.findRecent(limit);
  },
};
