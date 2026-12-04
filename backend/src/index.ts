import cors from 'cors';
import express from 'express';
import { config } from './config';
import { testDatabaseConnection } from './db';
import { errorHandler, HttpError } from './http';
import apiRouter from './routes';

const app = express();

app.use(
  cors({
    origin: config.corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

app.use(express.json());

app.use('/api', apiRouter);

app.use((_req, _res, next) => {
  next(new HttpError(404, 'Ruta no encontrada.'));
});

app.use(errorHandler);

async function bootstrap(): Promise<void> {
  try {
    await testDatabaseConnection();
    console.log('Conexión a MySQL verificada correctamente.');
  } catch (err) {
    console.warn(
      'Advertencia: no se pudo verificar la conexión inicial a MySQL. Verifique que el servicio esté activo.',
      err instanceof Error ? err.message : err,
    );
  }

  app.listen(config.port, config.host, () => {
    console.log(`SATD Backend escuchando en http://${config.host}:${config.port}/api`);
  });
}

void bootstrap();
