import { HttpError } from '../http';

export type ClasificacionRiesgo = 'Bajo' | 'Medio' | 'Alto' | 'Crítico';

export interface EvaluacionRiesgo {
  probabilidad: number;
  impacto: number;
  nivel_riesgo: number;
  clasificacion_riesgo: ClasificacionRiesgo;
}

export function clasificarRiesgo(score: number): ClasificacionRiesgo {
  if (score <= 4) return 'Bajo';
  if (score <= 9) return 'Medio';
  if (score <= 14) return 'Alto';
  return 'Crítico';
}

export function evaluarRiesgo(probabilidad: unknown, impacto: unknown): EvaluacionRiesgo {
  const prob = Number(probabilidad);
  const imp = Number(impacto);

  if (!Number.isInteger(prob) || prob < 1 || prob > 5) {
    throw new HttpError(400, 'La probabilidad debe ser un número entero entre 1 y 5.');
  }

  if (!Number.isInteger(imp) || imp < 1 || imp > 5) {
    throw new HttpError(400, 'El impacto debe ser un número entero entre 1 y 5.');
  }

  const nivel_riesgo = prob * imp;
  const clasificacion_riesgo = clasificarRiesgo(nivel_riesgo);

  return {
    probabilidad: prob,
    impacto: imp,
    nivel_riesgo,
    clasificacion_riesgo,
  };
}
