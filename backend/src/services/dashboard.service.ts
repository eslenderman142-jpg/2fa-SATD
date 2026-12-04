import { DashboardModel } from '../models';
import { SECTORES_CRITICOS } from './activos.service';
import { CLASIFICACIONES_RIESGO } from './incidentes.service';

export interface DashboardResumen {
  incidentesActivos: number;
  porRiesgo: Array<{ clasificacion_riesgo: string; total: number }>;
  porSector: Array<{ sector: string; total: number }>;
}

export const DashboardService = {
  async obtenerResumen(): Promise<DashboardResumen> {
    const [incidentesActivos, rawByRisk, rawBySector] = await Promise.all([
      DashboardModel.countActiveIncidents(),
      DashboardModel.countByRisk(),
      DashboardModel.countBySector(),
    ]);

    const riskMap = new Map<string, number>();
    for (const row of rawByRisk) {
      riskMap.set(row.clasificacion_riesgo, Number(row.total));
    }

    const orderRisk = [...CLASIFICACIONES_RIESGO].reverse();
    const porRiesgo = orderRisk.map((clasificacion) => ({
      clasificacion_riesgo: clasificacion,
      total: riskMap.get(clasificacion) ?? 0,
    }));

    const sectorMap = new Map<string, number>();
    for (const row of rawBySector) {
      sectorMap.set(row.sector, Number(row.total));
    }

    const porSector = SECTORES_CRITICOS.map((sector) => ({
      sector,
      total: sectorMap.get(sector) ?? 0,
    })).sort((a, b) => b.total - a.total);

    return {
      incidentesActivos,
      porRiesgo,
      porSector,
    };
  },
};
