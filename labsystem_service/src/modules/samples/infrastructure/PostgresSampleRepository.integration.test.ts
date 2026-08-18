import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createDatabase } from '../../../infrastructure/database/database';
import { CreateSampleUseCase } from '../application/CreateSampleUseCase';
import { SampleQueries } from '../application/SampleQueries';
import { PostgresSampleRepository } from './PostgresSampleRepository';

const databaseUrl = process.env.DATABASE_URL;
const suite = databaseUrl ? describe : describe.skip;

suite('PostgresSampleRepository', () => {
  const database = createDatabase(databaseUrl ?? '');
  const repository = new PostgresSampleRepository(database);

  beforeEach(async () => {
    await database.deleteFrom('outbox_events').execute();
    await database.deleteFrom('audit_events').execute();
    await database.deleteFrom('sample_triage').execute();
    await database.deleteFrom('samples').execute();
  });

  afterAll(async () => database.destroy());

  it('persiste e recupera metadados e auditoria JSONB', async () => {
    const create = new CreateSampleUseCase(repository);
    const queries = new SampleQueries(repository);
    const sample = await create.execute({
      tenantId: '00000000-0000-4000-8000-000000000001',
      actorId: 'integration-user',
      serviceOrderId: '10000000-0000-4000-8000-000000000001',
      sealNumber: 'SEAL-POSTGRES-001',
      productCode: 'DIESEL-S10',
      deviceId: 'integration-device',
      appVersion: '1.0.0',
      capturedAtDevice: new Date('2026-07-15T10:00:00-03:00'),
      timeZone: 'America/Sao_Paulo',
      latitude: -23.96,
      longitude: -46.33,
      locationAccuracyMeters: 4,
    });
    const stored = await repository.findById(sample.snapshot.tenantId, sample.snapshot.id);
    expect(stored?.snapshot.deviceMetadata.deviceId).toBe('integration-device');
    expect(await queries.timeline(sample.snapshot.tenantId, sample.snapshot.id)).toHaveLength(1);
    const outbox = await database.selectFrom('outbox_events').selectAll().execute();
    expect(outbox).toHaveLength(1);
  });
});
