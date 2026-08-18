import type { FastifyInstance } from 'fastify';
import type { AppContainer } from '../../../container';
import { parseBody, parseParams } from '../../../infrastructure/http/validate';
import {
  CreateSampleSchema,
  SampleIdParamsSchema,
  TriageSchema,
} from '../schemas/sample.schemas';

function serializeSample(sample: Awaited<ReturnType<AppContainer['createSample']['execute']>>) {
  return sample.snapshot;
}

export function registerSampleRoutes(app: FastifyInstance, container: AppContainer): void {
  app.get(
    '/api/v1/samples',
    { preHandler: app.authenticate },
    async (request) => {
      const samples = await container.sampleQueries.list(request.actor.tenantId);
      return { data: samples.map((sample) => serializeSample(sample)) };
    },
  );

  app.post(
    '/api/v1/samples',
    { preHandler: app.authenticate },
    async (request, reply) => {
      const body = await parseBody(CreateSampleSchema, request, reply);
      if (!body) return;
      const sample = await container.createSample.execute({
        tenantId: request.actor.tenantId,
        actorId: request.actor.userId,
        serviceOrderId: body.serviceOrderId,
        sealNumber: body.sealNumber,
        productCode: body.productCode,
        deviceId: body.device.deviceId,
        appVersion: body.device.appVersion,
        capturedAtDevice: new Date(body.device.capturedAtDevice),
        timeZone: body.device.timeZone,
        latitude: body.device.location.latitude,
        longitude: body.device.location.longitude,
        locationAccuracyMeters: body.device.location.accuracyMeters,
      });
      return reply.status(201).send({ data: serializeSample(sample) });
    },
  );

  app.post(
    '/api/v1/samples/:sampleId/triage',
    { preHandler: app.authenticate },
    async (request, reply) => {
      const params = await parseParams(SampleIdParamsSchema, request, reply);
      const body = await parseBody(TriageSchema, request, reply);
      if (!params || !body) return;
      const sample = await container.performTriage.execute({
        tenantId: request.actor.tenantId,
        actorId: request.actor.userId,
        sampleId: params.sampleId,
        sealMatches: body.sealMatches,
        containerIntact: body.containerIntact,
        sufficientVolume: body.sufficientVolume,
        reason: body.reason,
      });
      return { data: serializeSample(sample) };
    },
  );

  app.get(
    '/api/v1/samples/:sampleId/timeline',
    { preHandler: app.authenticate },
    async (request, reply) => {
      const params = await parseParams(SampleIdParamsSchema, request, reply);
      if (!params) return;
      const events = await container.sampleQueries.timeline(request.actor.tenantId, params.sampleId);
      return { data: events };
    },
  );
}
