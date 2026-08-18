import { randomUUID } from 'node:crypto';
import type { SampleStatus } from '../domain/SampleStatus';
import type { AuditEvent } from './SampleRepository';

interface CreateAuditEventInput {
  readonly tenantId: string;
  readonly sampleId: string;
  readonly eventType: string;
  readonly fromStatus: SampleStatus | null;
  readonly toStatus: SampleStatus;
  readonly actorId: string;
  readonly reason?: string | null;
  readonly metadata?: Readonly<Record<string, string | number | boolean | null>>;
  readonly occurredAt?: Date;
}

export function createAuditEvent(input: CreateAuditEventInput): AuditEvent {
  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    sampleId: input.sampleId,
    eventType: input.eventType,
    fromStatus: input.fromStatus,
    toStatus: input.toStatus,
    actorId: input.actorId,
    reason: input.reason ?? null,
    metadata: input.metadata ?? {},
    occurredAt: input.occurredAt ?? new Date(),
  };
}
