import { NextFunction, Request, Response } from 'express';

export class HttpError extends Error {
  public readonly status: number;
  public readonly detalles?: string[];

  constructor(status: number, message: string, detalles?: string[]) {
    super(message);
    this.status = status;
    this.detalles = detalles;
    Object.setPrototypeOf(this, HttpError.prototype);
  }
}

export type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => Promise<void>;

export function asyncHandler(fn: AsyncRequestHandler) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof HttpError) {
    const payload: { error: string; detalles?: string[] } = { error: err.message };
    if (err.detalles && err.detalles.length > 0) {
      payload.detalles = err.detalles;
    }
    res.status(err.status).json(payload);
    return;
  }

  console.error('Error interno no controlado:', err);
  res.status(500).json({ error: 'Error interno del servidor.' });
}
