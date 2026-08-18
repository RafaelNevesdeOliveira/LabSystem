import { randomUUID } from 'node:crypto';
import type { Kysely, Selectable, Transaction } from 'kysely';
import type { DatabaseSchema, SamplesTable } from '../../../infrastructure/database/schema';
import { ConflictError } from '../../../shared/errors/AppError';
import type { AuditEvent, SampleRepository, TriageDecision } from '../application/SampleRepository';
import { Sample, type DeviceMetadata } from '../domain/Sample';
import type { SampleStatus } from '../domain/SampleStatus';

export class PostgresSampleRepository implements SampleRepository {
  constructor(private readonly db: Kysely<DatabaseSchema>) {}

  async create(sample: Sample, auditEvent: AuditEvent): Promise<Sample> {
    try {
      await this.db.transaction().execute(async (trx) => {
        const snapshot = sample.snapshot;
        await trx
          .insertInto('samples')
          .values({
            id: snapshot.id,
            tenant_id: snapshot.tenantId,
            service_order_id: snapshot.serviceOrderId,
            seal_number: snapshot.sealNumber,
            product_code: snapshot.productCode,
            status: snapshot.status,
            device_metadata: JSON.stringify(snapshot.deviceMetadata),
            created_by: snapshot.createdBy,
            created_at: snapshot.createdAt,
            updated_at: snapshot.updatedAt,
          })
          .execute();
        await this.insertAuditEvent(trx, auditEvent);
        await this.insertOutboxEvent(trx, auditEvent);
      });
      return sample;
    } catch (error) {
      if (error instanceof Error && this.isUniqueViolation(error)) {
        throw new ConflictError('Número de lacre já utilizado neste tenant');
      }
      throw error;
    }
  }

  async findById(tenantId: string, sampleId: string): Promise<Sample | null> {
    const row = await this.db
      .selectFrom('samples')
      .selectAll()
      .where('tenant_id', '=', tenantId)
      .where('id', '=', sampleId)
      .executeTakeFirst();
    return row ? this.mapSample(row) : null;
  }

  async list(tenantId: string): Promise<readonly Sample[]> {
    const rows = await this.db
      .selectFrom('samples')
      .selectAll()
      .where('tenant_id', '=', tenantId)
      .orderBy('created_at', 'desc')
      .limit(100)
      .execute();
    return rows.map((row) => this.mapSample(row));
  }

  async saveTriage(
    sample: Sample,
    decision: TriageDecision,
    events: readonly AuditEvent[],
  ): Promise<Sample> {
    await this.db.transaction().execute(async (trx) => {
      const snapshot = sample.snapshot;
      await trx
        .updateTable('samples')
        .set({ status: snapshot.status, updated_at: snapshot.updatedAt })
        .where('tenant_id', '=', snapshot.tenantId)
        .where('id', '=', snapshot.id)
        .executeTakeFirstOrThrow();
      await trx
        .insertInto('sample_triage')
        .values({
          tenant_id: snapshot.tenantId,
          sample_id: snapshot.id,
          outcome: decision.outcome,
          seal_matches: decision.sealMatches,
          container_intact: decision.containerIntact,
          sufficient_volume: decision.sufficientVolume,
          reason: decision.reason,
          performed_by: events[0]?.actorId ?? snapshot.createdBy,
          performed_at: snapshot.updatedAt,
        })
        .execute();
      for (const event of events) {
        await this.insertAuditEvent(trx, event);
        await this.insertOutboxEvent(trx, event);
      }
    });
    return sample;
  }

  async getTimeline(tenantId: string, sampleId: string): Promise<readonly AuditEvent[]> {
    const rows = await this.db
      .selectFrom('audit_events')
      .selectAll()
      .where('tenant_id', '=', tenantId)
      .where('sample_id', '=', sampleId)
      .orderBy('occurred_at', 'asc')
      .execute();
    return rows.map((row) => ({
      id: row.id,
      tenantId: row.tenant_id,
      sampleId: row.sample_id,
      eventType: row.event_type,
      fromStatus: row.from_status as SampleStatus | null,
      toStatus: row.to_status as SampleStatus,
      actorId: row.actor_id,
      reason: row.reason,
      metadata: row.metadata,
      occurredAt: new Date(row.occurred_at),
    }));
  }

  private async insertAuditEvent(
    trx: Transaction<DatabaseSchema>,
    event: AuditEvent,
  ): Promise<void> {
    await trx
      .insertInto('audit_events')
      .values({
        id: event.id,
        tenant_id: event.tenantId,
        sample_id: event.sampleId,
        event_type: event.eventType,
        from_status: event.fromStatus,
        to_status: event.toStatus,
        actor_id: event.actorId,
        reason: event.reason,
        metadata: JSON.stringify(event.metadata),
        occurred_at: event.occurredAt,
      })
      .execute();
  }

  private async insertOutboxEvent(
    trx: Transaction<DatabaseSchema>,
    event: AuditEvent,
  ): Promise<void> {
    await trx
      .insertInto('outbox_events')
      .values({
        id: randomUUID(),
        tenant_id: event.tenantId,
        event_type: event.eventType,
        aggregate_type: 'Sample',
        aggregate_id: event.sampleId,
        dedupe_key: event.id,
        payload: JSON.stringify(event),
        available_at: event.occurredAt,
        processed_at: null,
        last_error: null,
        created_at: event.occurredAt,
      })
      .execute();
  }

  private mapSample(row: Selectable<SamplesTable>): Sample {
    const rawMetadata = row.device_metadata;
    const metadata: DeviceMetadata = {
      deviceId: String(rawMetadata['deviceId']),
      appVersion: String(rawMetadata['appVersion']),
      capturedAtDevice: new Date(String(rawMetadata['capturedAtDevice'])),
      receivedAtServer: new Date(String(rawMetadata['receivedAtServer'])),
      timeZone: String(rawMetadata['timeZone']),
      latitude: Number(rawMetadata['latitude']),
      longitude: Number(rawMetadata['longitude']),
      locationAccuracyMeters: Number(rawMetadata['locationAccuracyMeters']),
    };
    return new Sample({
      id: row.id,
      tenantId: row.tenant_id,
      serviceOrderId: row.service_order_id,
      sealNumber: row.seal_number,
      productCode: row.product_code,
      status: row.status as SampleStatus,
      deviceMetadata: metadata,
      createdBy: row.created_by,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    });
  }

  private isUniqueViolation(error: object): boolean {
    return 'code' in error && error.code === '23505';
  }
}
