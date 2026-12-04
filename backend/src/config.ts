import dotenv from 'dotenv';

dotenv.config();

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Variable de entorno requerida faltante: ${name}`);
  }
  return value;
}

function parsePort(value: string | undefined, fallback: number, name: string): number {
  if (!value || !value.trim()) {
    return fallback;
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0 || parsed > 65535) {
    throw new Error(`Puerto inválido en variable de entorno ${name}: ${value}`);
  }
  return parsed;
}

const rawCors = requireEnv('CORS_ORIGIN');
const corsOrigins = rawCors
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (corsOrigins.length === 0) {
  throw new Error('Variable de entorno CORS_ORIGIN debe contener al menos un origen válido.');
}

export const config = {
  host: process.env.HOST?.trim() || '0.0.0.0',
  port: parsePort(process.env.PORT, 3000, 'PORT'),
  db: {
    host: requireEnv('DB_HOST'),
    port: parsePort(process.env.DB_PORT, 3306, 'DB_PORT'),
    user: requireEnv('DB_USER'),
    password: requireEnv('DB_PASSWORD'),
    database: requireEnv('DB_NAME'),
  },
  jwt: {
    secret: requireEnv('JWT_SECRET'),
    expiresIn: process.env.JWT_EXPIRES_IN?.trim() || '8h',
  },
  corsOrigin: corsOrigins.length === 1 ? corsOrigins[0] : corsOrigins,
} as const;
