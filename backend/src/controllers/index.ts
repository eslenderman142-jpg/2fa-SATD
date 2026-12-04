import { Request, Response } from 'express';
import { HttpError } from '../http';
import { ActivosService } from '../services/activos.service';
import { AuthService } from '../services/auth.service';
import { BitacoraService } from '../services/bitacora.service';
import { DashboardService } from '../services/dashboard.service';
import { DecisionesService } from '../services/decisiones.service';
import { IncidentesService } from '../services/incidentes.service';
import { UsuariosService } from '../services/usuarios.service';

function parsePositiveInt(raw: string, label = 'identificador'): number {
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new HttpError(400, `El ${label} debe ser un número entero positivo.`);
  }
  return value;
}

function getAuthUser(req: Request) {
  if (!req.user) {
    throw new HttpError(401, 'No autenticado. Inicie sesión.');
  }
  return req.user;
}

export const AuthController = {
  async login(req: Request, res: Response): Promise<void> {
    const { username, password } = req.body ?? {};
    const result = await AuthService.login(username, password);
    res.status(200).json(result);
  },

  async me(req: Request, res: Response): Promise<void> {
    const authUser = getAuthUser(req);
    const user = await AuthService.me(authUser.id);
    res.status(200).json(user);
  },

  async logout(req: Request, res: Response): Promise<void> {
    const authUser = getAuthUser(req);
    await AuthService.logout(authUser.id, authUser.username);
    res.status(200).json({ message: 'Sesión cerrada correctamente.' });
  },
};

export const DashboardController = {
  async resumen(_req: Request, res: Response): Promise<void> {
    const summary = await DashboardService.obtenerResumen();
    res.status(200).json(summary);
  },
};

export const IncidentesController = {
  async listar(req: Request, res: Response): Promise<void> {
    const tipo = typeof req.query.tipo === 'string' && req.query.tipo.trim() ? req.query.tipo.trim() : undefined;
    const estado =
      typeof req.query.estado === 'string' && req.query.estado.trim() ? req.query.estado.trim() : undefined;
    const clasificacion_riesgo =
      typeof req.query.clasificacion_riesgo === 'string' && req.query.clasificacion_riesgo.trim()
        ? req.query.clasificacion_riesgo.trim()
        : undefined;

    const list = await IncidentesService.listar({ tipo, estado, clasificacion_riesgo });
    res.status(200).json(list);
  },

  async obtener(req: Request, res: Response): Promise<void> {
    const id = parsePositiveInt(req.params.id, 'id de incidente');
    const incident = await IncidentesService.obtenerPorId(id);
    res.status(200).json(incident);
  },

  async crear(req: Request, res: Response): Promise<void> {
    const authUser = getAuthUser(req);
    const created = await IncidentesService.crear(req.body ?? {}, authUser.id);
    res.status(201).json(created);
  },

  async actualizar(req: Request, res: Response): Promise<void> {
    const authUser = getAuthUser(req);
    const id = parsePositiveInt(req.params.id, 'id de incidente');
    const updated = await IncidentesService.actualizar(id, req.body ?? {}, authUser.id);
    res.status(200).json(updated);
  },

  async eliminar(req: Request, res: Response): Promise<void> {
    const authUser = getAuthUser(req);
    const id = parsePositiveInt(req.params.id, 'id de incidente');
    await IncidentesService.eliminar(id, authUser.id);
    res.status(204).send();
  },
};

export const ActivosController = {
  async listar(_req: Request, res: Response): Promise<void> {
    const list = await ActivosService.listar();
    res.status(200).json(list);
  },

  async obtener(req: Request, res: Response): Promise<void> {
    const id = parsePositiveInt(req.params.id, 'id de activo');
    const asset = await ActivosService.obtenerPorId(id);
    res.status(200).json(asset);
  },

  async crear(req: Request, res: Response): Promise<void> {
    const authUser = getAuthUser(req);
    const created = await ActivosService.crear(req.body ?? {}, authUser.id);
    res.status(201).json(created);
  },

  async actualizar(req: Request, res: Response): Promise<void> {
    const authUser = getAuthUser(req);
    const id = parsePositiveInt(req.params.id, 'id de activo');
    const updated = await ActivosService.actualizar(id, req.body ?? {}, authUser.id);
    res.status(200).json(updated);
  },

  async eliminar(req: Request, res: Response): Promise<void> {
    const authUser = getAuthUser(req);
    const id = parsePositiveInt(req.params.id, 'id de activo');
    await ActivosService.eliminar(id, authUser.id);
    res.status(204).send();
  },
};

export const DecisionesController = {
  async listar(req: Request, res: Response): Promise<void> {
    const list = await DecisionesService.listarPorIncidente(req.query.incidente_id);
    res.status(200).json(list);
  },

  async crear(req: Request, res: Response): Promise<void> {
    const authUser = getAuthUser(req);
    const created = await DecisionesService.registrar(req.body ?? {}, authUser.id);
    res.status(201).json(created);
  },
};

export const BitacoraController = {
  async listar(req: Request, res: Response): Promise<void> {
    const logs = await BitacoraService.listar(req.query.limit);
    res.status(200).json(logs);
  },
};

export const UsuariosController = {
  async listar(_req: Request, res: Response): Promise<void> {
    const users = await UsuariosService.listar();
    res.status(200).json(users);
  },

  async listarRoles(_req: Request, res: Response): Promise<void> {
    const roles = await UsuariosService.listarRoles();
    res.status(200).json(roles);
  },

  async crear(req: Request, res: Response): Promise<void> {
    const authUser = getAuthUser(req);
    const created = await UsuariosService.crear(req.body ?? {}, authUser.id);
    res.status(201).json(created);
  },

  async actualizar(req: Request, res: Response): Promise<void> {
    const authUser = getAuthUser(req);
    const id = parsePositiveInt(req.params.id, 'id de usuario');
    const updated = await UsuariosService.actualizar(id, req.body ?? {}, authUser.id);
    res.status(200).json(updated);
  },

  async eliminar(req: Request, res: Response): Promise<void> {
    const authUser = getAuthUser(req);
    const id = parsePositiveInt(req.params.id, 'id de usuario');
    await UsuariosService.eliminar(id, authUser.id);
    res.status(204).send();
  },
};
