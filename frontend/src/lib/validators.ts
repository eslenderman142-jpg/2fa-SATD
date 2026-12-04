import { RiskClassification } from '../types';

export function computeRiskPreview(
  probabilidad: number,
  impacto: number,
): { score: number; classification: RiskClassification } {
  const score = probabilidad * impacto;
  const classification: RiskClassification =
    score <= 4
      ? 'Bajo'
      : score <= 9
        ? 'Medio'
        : score <= 14
          ? 'Alto'
          : 'Crítico';
  return { score, classification };
}

export function validateRequired(value: string, label: string): string | undefined {
  if (!value.trim()) {
    return `El campo ${label} es obligatorio.`;
  }
  return undefined;
}

export function validateMinLength(
  value: string,
  min: number,
  customMessage?: string,
): string | undefined {
  if (value.trim().length < min) {
    return customMessage ?? `Debe tener al menos ${min} caracteres.`;
  }
  return undefined;
}

export function validateRange1To5(value: number, label: string): string | undefined {
  if (!Number.isInteger(value) || value < 1 || value > 5) {
    return `${label} debe ser un valor entero entre 1 y 5.`;
  }
  return undefined;
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return date.toLocaleString('es-BO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}
