import { ClasificacionRiesgo } from './riesgo.service';

export interface RecomendacionResultado {
  accion_recomendada: string;
  acciones: string[];
}

const ACCIONES_BASE_POR_TIPO: Record<string, string[]> = {
  ransomware: [
    'Aislar la red del activo afectado',
    'Activar respaldo/backup',
    'Preservar evidencia forense',
  ],
  DDoS: [
    'Activar mitigación de tráfico',
    'Aplicar rate limiting',
    'Coordinar con el proveedor de internet',
  ],
  phishing: [
    'Bloquear correos/URLs maliciosos',
    'Forzar cambio de credenciales',
    'Capacitar a usuarios afectados',
  ],
  'intrusión SCADA': [
    'Aislar la red OT/SCADA',
    'Activar protocolos de control industrial',
    'Verificar seguridad física del proceso',
  ],
  desinformación: [
    'Publicar información oficial',
    'Monitorear redes sociales',
    'Activar canal de verificación',
  ],
};

export function generarRecomendaciones(
  tipo: string,
  clasificacion: ClasificacionRiesgo | string,
): RecomendacionResultado {
  const base = ACCIONES_BASE_POR_TIPO[tipo] ?? [
    'Contener el incidente en el activo afectado',
    'Preservar evidencia técnica',
  ];

  const acciones = [...base];

  if (clasificacion === 'Alto' || clasificacion === 'Crítico') {
    acciones.push('Escalar a la autoridad competente');
  }

  if (clasificacion === 'Crítico') {
    acciones.push('Comunicar a la población');
  }

  return {
    accion_recomendada: acciones[0],
    acciones,
  };
}
