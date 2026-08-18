import { timingSafeEqual } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import type { AppConfig } from '../../../config/app-config';
import { parseBody } from '../../../infrastructure/http/validate';
import { LoginSchema } from '../schemas/auth.schemas';

const ADMIN_USER_ID = '00000000-0000-4000-8000-000000000001';
const LOCAL_TENANT_ID = '00000000-0000-4000-8000-000000000001';

function safelyEquals(received: string, expected: string): boolean {
  const receivedBuffer = Buffer.from(received);
  const expectedBuffer = Buffer.from(expected);
  return receivedBuffer.length === expectedBuffer.length && timingSafeEqual(receivedBuffer, expectedBuffer);
}

export function registerAuthRoutes(app: FastifyInstance, config: AppConfig): void {
  app.post('/api/v1/auth/login', async (request, reply) => {
    const body = await parseBody(LoginSchema, request, reply);
    if (!body) return;

    const validEmail = safelyEquals(body.email.toLowerCase(), config.auth.adminEmail);
    const validPassword = safelyEquals(body.password, config.auth.adminPassword);
    if (!validEmail || !validPassword) {
      return reply.status(401).send({
        error: { code: 'INVALID_CREDENTIALS', message: 'E-mail ou senha inválidos', requestId: request.id },
      });
    }

    const user = {
      id: ADMIN_USER_ID,
      tenantId: LOCAL_TENANT_ID,
      name: config.auth.adminName,
      email: config.auth.adminEmail,
      roles: ['ADMIN'] as const,
    };
    const accessToken = app.jwt.sign(
      {
        sub: user.id,
        tenantId: user.tenantId,
        roles: user.roles,
        email: user.email,
        name: user.name,
        type: 'access' as const,
      },
      { expiresIn: '8h' },
    );

    return reply.send({ data: { accessToken, expiresInSeconds: 28_800, user } });
  });
}
