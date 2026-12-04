import { NextFunction, Request, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { config } from '../config';
import { HttpError } from '../http';

export interface AuthenticatedUser {
  id: number;
  username: string;
  rol: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

interface TokenPayload extends Omit<JwtPayload, 'sub'> {
  sub?: string | number;
  username?: string;
  rol?: string;
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new HttpError(401, 'No autenticado. Inicie sesión.'));
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    next(new HttpError(401, 'No autenticado. Inicie sesión.'));
    return;
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret) as TokenPayload;
    const userId = Number(decoded.sub);
    if (!Number.isInteger(userId) || userId <= 0 || !decoded.username || !decoded.rol) {
      next(new HttpError(401, 'No autenticado. Inicie sesión.'));
      return;
    }

    req.user = {
      id: userId,
      username: decoded.username,
      rol: decoded.rol,
    };
    next();
  } catch {
    next(new HttpError(401, 'No autenticado. Inicie sesión.'));
  }
}
