import { z } from 'zod';

const EnvironmentSchema = z.enum(['development', 'test', 'production']);

const RawConfigSchema = z.object({
  NODE_ENV: EnvironmentSchema.default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  HOST: z.string().min(1).default('0.0.0.0'),
  DATABASE_MODE: z.enum(['memory', 'postgres']).default('memory'),
  DATABASE_URL: z.string().default(''),
  JWT_SECRET: z.string().default(''),
  AUTH_ENABLED: z.enum(['true', 'false']).default('false'),
  ADMIN_EMAIL: z.string().email().default('admin@labsystem.local'),
  ADMIN_PASSWORD: z.string().min(8).default('LabSystem@2026'),
  ADMIN_NAME: z.string().min(2).max(120).default('Administrador LabSystem'),
  CORS_ORIGINS: z.string().default('http://localhost:4200,http://127.0.0.1:4200'),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  RATE_LIMIT_WINDOW: z.string().min(1).default('1 minute'),
});

export interface AppConfig {
  readonly environment: z.infer<typeof EnvironmentSchema>;
  readonly server: {
    readonly port: number;
    readonly host: string;
  };
  readonly database: {
    readonly mode: 'memory' | 'postgres';
    readonly url: string;
  };
  readonly auth: {
    readonly enabled: boolean;
    readonly jwtSecret: string;
    readonly adminEmail: string;
    readonly adminPassword: string;
    readonly adminName: string;
  };
  readonly cors: {
    readonly origins: readonly string[];
  };
  readonly rateLimit: {
    readonly max: number;
    readonly timeWindow: string;
  };
}

export function loadAppConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const raw = RawConfigSchema.parse(env);
  const authEnabled = raw.AUTH_ENABLED === 'true';

  if (raw.NODE_ENV === 'production' && !authEnabled) {
    throw new Error('AUTH_ENABLED deve ser true em produção');
  }
  const jwtSecret = raw.JWT_SECRET || 'labsystem-local-jwt-secret-change-before-production';
  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET deve possuir ao menos 32 caracteres');
  }
  if (raw.NODE_ENV === 'production' && raw.ADMIN_PASSWORD === 'LabSystem@2026') {
    throw new Error('ADMIN_PASSWORD padrão deve ser alterada em produção');
  }
  if (raw.DATABASE_MODE === 'postgres' && !raw.DATABASE_URL) {
    throw new Error('DATABASE_URL é obrigatória quando DATABASE_MODE=postgres');
  }

  const origins = raw.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  if (raw.NODE_ENV === 'production' && origins.includes('*')) {
    throw new Error('CORS_ORIGINS não pode conter * em produção');
  }

  return {
    environment: raw.NODE_ENV,
    server: { port: raw.PORT, host: raw.HOST },
    database: { mode: raw.DATABASE_MODE, url: raw.DATABASE_URL },
    auth: {
      enabled: authEnabled,
      jwtSecret,
      adminEmail: raw.ADMIN_EMAIL.toLowerCase(),
      adminPassword: raw.ADMIN_PASSWORD,
      adminName: raw.ADMIN_NAME,
    },
    cors: { origins },
    rateLimit: { max: raw.RATE_LIMIT_MAX, timeWindow: raw.RATE_LIMIT_WINDOW },
  };
}
