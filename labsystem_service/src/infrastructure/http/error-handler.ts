import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from '../../shared/errors/AppError';

export function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply,
): void {
  if (error instanceof AppError) {
    request.log.warn({ err: error, code: error.code }, 'Falha operacional na requisição');
    void reply.status(error.statusCode).send({
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
        requestId: request.id,
      },
    });
    return;
  }
  const statusCode = error.statusCode && error.statusCode < 500 ? error.statusCode : 500;
  request.log.error({ err: error, requestId: request.id }, 'Erro inesperado na requisição');
  void reply.status(statusCode).send({
    error: {
      code: statusCode === 500 ? 'INTERNAL_ERROR' : 'VALIDATION_ERROR',
      message: statusCode === 500 ? 'Erro interno do servidor' : error.message,
      requestId: request.id,
    },
  });
}
