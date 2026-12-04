export type UserRoleName = 'Administrador' | 'Analista' | 'Comandante';

export type IncidentType =
  | 'ransomware'
  | 'DDoS'
  | 'phishing'
  | 'intrusión SCADA'
  | 'desinformación';

export type CriticalSector =
  | 'Energía'
  | 'Banca'
  | 'Telecomunicaciones'
  | 'Hidrocarburos'
  | 'Salud';

export type IncidentStatus = 'Registrado' | 'En Mitigación' | 'Resuelto';

export type RiskClassification = 'Bajo' | 'Medio' | 'Alto' | 'Crítico';

export interface Role {
  id: number;
  nombre: UserRoleName | string;
  descripcion?: string;
}

export interface AuthUser {
  id: number;
  nombre_completo: string;
  username: string;
  rol: {
    id: number;
    nombre: UserRoleName;
  };
}

export interface LoginResponse {
  token: string;
  usuario: AuthUser;
}

export interface CriticalAsset {
  id: number;
  sector: CriticalSector;
  nombre: string;
  descripcion: string;
  estado: string;
  creado_en: string;
}

export interface Incident {
  id: number;
  tipo: IncidentType;
  activo_critico_id: number;
  activo_nombre: string;
  sector: CriticalSector;
  descripcion: string;
  probabilidad: number;
  impacto: number;
  nivel_riesgo: number;
  clasificacion_riesgo: RiskClassification;
  estado: IncidentStatus;
  fecha_registro: string;
}

export interface RecommendationResult {
  accion_recomendada: string;
  acciones: string[];
}

export interface IncidentDetail extends Incident {
  recomendacion: RecommendationResult;
}

export interface Decision {
  id: number;
  incidente_id: number;
  usuario_id: number;
  usuario_nombre: string;
  accion_recomendada: string;
  decision_final: string;
  justificacion: string;
  fecha_decision: string;
}

export interface BitacoraEntry {
  id: number;
  usuario_id: number | null;
  incidente_id: number | null;
  username: string;
  accion: string;
  detalle: string;
  fecha_hora: string;
}

export interface DashboardSummary {
  incidentesActivos: number;
  porRiesgo: Array<{ clasificacion_riesgo: RiskClassification; total: number }>;
  porSector: Array<{ sector: CriticalSector; total: number }>;
}

export interface ManagedUser {
  id: number;
  nombre_completo: string;
  username: string;
  rol_id: number;
  rol_nombre: UserRoleName;
  creado_en: string;
}
