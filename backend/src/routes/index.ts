import { Router } from 'express';
import {
  ActivosController,
  AuthController,
  BitacoraController,
  DashboardController,
  DecisionesController,
  IncidentesController,
  UsuariosController,
} from '../controllers';
import { asyncHandler } from '../http';
import { requireAuth } from '../middleware/auth';
import { requireRole } from '../middleware/roles';

const apiRouter = Router();

// Salud del servicio
apiRouter.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Autenticación
const authRouter = Router();
authRouter.post('/login', asyncHandler(AuthController.login));
authRouter.get('/me', requireAuth, asyncHandler(AuthController.me));
authRouter.post('/logout', requireAuth, asyncHandler(AuthController.logout));
apiRouter.use('/auth', authRouter);

// Dashboard
const dashboardRouter = Router();
dashboardRouter.use(requireAuth);
dashboardRouter.get('/resumen', asyncHandler(DashboardController.resumen));
apiRouter.use('/dashboard', dashboardRouter);

// Incidentes
const incidentesRouter = Router();
incidentesRouter.use(requireAuth);
incidentesRouter.get('/', asyncHandler(IncidentesController.listar));
incidentesRouter.get('/:id', asyncHandler(IncidentesController.obtener));
incidentesRouter.post(
  '/',
  requireRole('Administrador', 'Analista'),
  asyncHandler(IncidentesController.crear),
);
incidentesRouter.put(
  '/:id',
  requireRole('Administrador', 'Analista'),
  asyncHandler(IncidentesController.actualizar),
);
incidentesRouter.delete(
  '/:id',
  requireRole('Administrador'),
  asyncHandler(IncidentesController.eliminar),
);
apiRouter.use('/incidentes', incidentesRouter);

// Activos críticos
const activosRouter = Router();
activosRouter.use(requireAuth);
activosRouter.get('/', asyncHandler(ActivosController.listar));
activosRouter.get('/:id', asyncHandler(ActivosController.obtener));
activosRouter.post(
  '/',
  requireRole('Administrador'),
  asyncHandler(ActivosController.crear),
);
activosRouter.put(
  '/:id',
  requireRole('Administrador', 'Analista'),
  asyncHandler(ActivosController.actualizar),
);
activosRouter.delete(
  '/:id',
  requireRole('Administrador'),
  asyncHandler(ActivosController.eliminar),
);
apiRouter.use('/activos', activosRouter);

// Decisiones
const decisionesRouter = Router();
decisionesRouter.use(requireAuth);
decisionesRouter.get('/', asyncHandler(DecisionesController.listar));
decisionesRouter.post(
  '/',
  requireRole('Comandante'),
  asyncHandler(DecisionesController.crear),
);
apiRouter.use('/decisiones', decisionesRouter);

// Bitácora
const bitacoraRouter = Router();
bitacoraRouter.use(requireAuth, requireRole('Administrador', 'Comandante'));
bitacoraRouter.get('/', asyncHandler(BitacoraController.listar));
apiRouter.use('/bitacora', bitacoraRouter);

// Usuarios
const usuariosRouter = Router();
usuariosRouter.use(requireAuth, requireRole('Administrador'));
usuariosRouter.get('/roles', asyncHandler(UsuariosController.listarRoles));
usuariosRouter.get('/', asyncHandler(UsuariosController.listar));
usuariosRouter.post('/', asyncHandler(UsuariosController.crear));
usuariosRouter.put('/:id', asyncHandler(UsuariosController.actualizar));
usuariosRouter.delete('/:id', asyncHandler(UsuariosController.eliminar));
apiRouter.use('/usuarios', usuariosRouter);

export default apiRouter;
