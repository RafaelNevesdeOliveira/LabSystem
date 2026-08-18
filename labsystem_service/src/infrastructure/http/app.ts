import { randomUUID } from 'node:crypto';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import Fastify, { type FastifyInstance } from 'fastify';
import type { AppConfig } from '../../config/app-config';
import type { AppContainer } from '../../container';
import { registerAuthRoutes } from '../../interfaces/http/routes/auth.routes';
import { registerSampleRoutes } from '../../interfaces/http/routes/sample.routes';
import { createAuthenticateHook } from './auth';
import { errorHandler } from './error-handler';

export async function buildApp(config: AppConfig, container: AppContainer): Promise<FastifyInstance> {
  const app = Fastify({
    logger: { level: config.environment === 'test' ? 'silent' : 'info' },
    genReqId: () => randomUUID(),
  });

  await app.register(cors, {
    origin: config.cors.origins.includes('*') ? true : [...config.cors.origins],
    credentials: false,
  });
  await app.register(rateLimit, config.rateLimit);
  await app.register(swagger, {
    openapi: {
      info: {
        title: 'LabSystem API',
        description: 'API de cadeia de custódia e rastreabilidade de inspeções industriais',
        version: '1.0.0',
      },
      components: {
        securitySchemes: {
          bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        },
      },
    },
  });
  await app.register(swaggerUi, { routePrefix: '/docs' });

  await app.register(jwt, { secret: config.auth.jwtSecret });
  app.decorateRequest('actor');
  app.decorate('authenticate', createAuthenticateHook(config));
  app.setErrorHandler(errorHandler);

  app.get('/health', async () => ({
    status: 'ok',
    databaseMode: config.database.mode,
    timestamp: new Date().toISOString(),
  }));

  registerAuthRoutes(app, config);
  registerSampleRoutes(app, container);

  app.addHook('onResponse', async (request, reply) => {
    if (request.url !== '/health') {
      request.log.info(
        { requestId: request.id, statusCode: reply.statusCode, responseTimeMs: reply.elapsedTime },
        'Requisição concluída',
      );
    }
  });

  app.addHook('onClose', async () => {
    await container.database?.destroy();
  });
  return app;
}
