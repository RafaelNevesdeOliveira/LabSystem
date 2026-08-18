import type { FastifyReply, FastifyRequest } from 'fastify';
import type { AppConfig } from '../../config/app-config';

export interface ActorContext {
  readonly userId: string;
  readonly tenantId: string;
  readonly roles: readonly string[];
}

export interface AccessTokenPayload {
  readonly sub: string;
  readonly tenantId: string;
  readonly roles: readonly string[];
  readonly email: string;
  readonly name: string;
  readonly type: 'access';
}

export function createAuthenticateHook(config: AppConfig) {
  return async function authenticate(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    if (!config.auth.enabled) {
      request.actor = {
        userId: 'local-development-user',
        tenantId: '00000000-0000-4000-8000-000000000001',
        roles: ['ADMIN'],
      };
      return;
    }
    try {
      await request.jwtVerify<AccessTokenPayload>();
      const payload = request.user;
      if (payload.type !== 'access') {
        await reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Token inválido' } });
        return;
      }
      request.actor = {
        userId: payload.sub,
        tenantId: payload.tenantId,
        roles: payload.roles,
      };
    } catch {
      await reply.status(401).send({
        error: { code: 'UNAUTHORIZED', message: 'Token ausente, expirado ou inválido' },
      });
    }
  };
}
