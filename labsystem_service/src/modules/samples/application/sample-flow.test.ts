import { describe, expect, it } from 'vitest';
import { CreateSampleUseCase } from './CreateSampleUseCase';
import { PerformTriageUseCase } from './PerformTriageUseCase';
import { SampleQueries } from './SampleQueries';
import { InMemorySampleRepository } from '../infrastructure/InMemorySampleRepository';

const tenantId = '00000000-0000-4000-8000-000000000001';

describe('fluxo de amostra', () => {
  it('registra coleta, rejeita na triagem e preserva a timeline', async () => {
    const repository = new InMemorySampleRepository();
    const create = new CreateSampleUseCase(repository);
    const triage = new PerformTriageUseCase(repository);
    const queries = new SampleQueries(repository);
    const sample = await create.execute({
      tenantId,
      actorId: 'inspector-1',
      serviceOrderId: '10000000-0000-4000-8000-000000000001',
      sealNumber: 'SEAL-001',
      productCode: 'DIESEL-S10',
      deviceId: 'device-1',
      appVersion: '1.0.0',
      capturedAtDevice: new Date('2026-07-15T10:00:00-03:00'),
      timeZone: 'America/Sao_Paulo',
      latitude: -23.96,
      longitude: -46.33,
      locationAccuracyMeters: 8,
    });
    const rejected = await triage.execute({
      tenantId,
      actorId: 'triage-1',
      sampleId: sample.snapshot.id,
      sealMatches: false,
      containerIntact: true,
      sufficientVolume: true,
      reason: 'Lacre físico divergente',
    });
    expect(rejected.snapshot.status).toBe('REJECTED');
    const timeline = await queries.timeline(tenantId, sample.snapshot.id);
    expect(timeline.map((event) => event.eventType)).toEqual([
      'sample.collected',
      'sample.triage.started',
      'sample.triage.rejected',
    ]);
  });
});
