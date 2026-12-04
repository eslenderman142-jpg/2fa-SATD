import { NextFunction, Request, Response } from 'express';
import { HttpError } from '../http';

export function requireRole(...allowedRoles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new HttpError(401, 'No autenticado. Inicie sesión.'));
      return;
    }

    if (!allowedRoles.includes(req.user.rol)) {
      next(new HttpError(403, 'No tiene permisos para esta acción.'));
      return;
    }

    next();
  };
}
