import type { Sample } from '../domain/Sample';
import type { SampleStatus } from '../domain/SampleStatus';

export interface AuditEvent {
  readonly id: string;
  readonly tenantId: string;
  readonly sampleId: string;
  readonly eventType: string;
  readonly fromStatus: SampleStatus | null;
  readonly toStatus: SampleStatus;
  readonly actorId: string;
  readonly reason: string | null;
  readonly metadata: Readonly<Record<string, string | number | boolean | null>>;
  readonly occurredAt: Date;
}

export interface TriageDecision {
  readonly outcome: 'ACCEPTED' | 'QUARANTINED' | 'REJECTED';
  readonly sealMatches: boolean;
  readonly containerIntact: boolean;
  readonly sufficientVolume: boolean;
  readonly reason: string | null;
}

export interface SampleRepository {
  create(sample: Sample, auditEvent: AuditEvent): Promise<Sample>;
  findById(tenantId: string, sampleId: string): Promise<Sample | null>;
  list(tenantId: string): Promise<readonly Sample[]>;
  saveTriage(
    sample: Sample,
    decision: TriageDecision,
    events: readonly AuditEvent[],
  ): Promise<Sample>;
  getTimeline(tenantId: string, sampleId: string): Promise<readonly AuditEvent[]>;
}
