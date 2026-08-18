import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ZodType } from 'zod';

export async function parseBody<T>(
  schema: ZodType<T>,
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<T | null> {
  const result = schema.safeParse(request.body);
  if (result.success) return result.data;
  await reply.status(422).send({
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Dados de entrada inválidos',
      details: result.error.issues,
      requestId: request.id,
    },
  });
  return null;
}

export async function parseParams<T>(
  schema: ZodType<T>,
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<T | null> {
  const result = schema.safeParse(request.params);
  if (result.success) return result.data;
  await reply.status(422).send({
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Parâmetros inválidos',
      details: result.error.issues,
      requestId: request.id,
    },
  });
  return null;
}
