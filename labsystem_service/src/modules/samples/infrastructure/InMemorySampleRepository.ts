import { ConflictError } from '../../../shared/errors/AppError';
import type { AuditEvent, SampleRepository, TriageDecision } from '../application/SampleRepository';
import { Sample } from '../domain/Sample';

export class InMemorySampleRepository implements SampleRepository {
  private readonly samples = new Map<string, Sample>();
  private readonly events = new Map<string, AuditEvent[]>();

  async create(sample: Sample, auditEvent: AuditEvent): Promise<Sample> {
    const key = this.key(sample.snapshot.tenantId, sample.snapshot.id);
    const sealAlreadyExists = [...this.samples.values()].some(
      (stored) =>
        stored.snapshot.tenantId === sample.snapshot.tenantId &&
        stored.snapshot.sealNumber === sample.snapshot.sealNumber,
    );
    if (sealAlreadyExists) throw new ConflictError('Número de lacre já utilizado neste tenant');
    this.samples.set(key, sample);
    this.events.set(key, [auditEvent]);
    return sample;
  }

  async findById(tenantId: string, sampleId: string): Promise<Sample | null> {
    return this.samples.get(this.key(tenantId, sampleId)) ?? null;
  }

  async list(tenantId: string): Promise<readonly Sample[]> {
    return [...this.samples.values()].filter((sample) => sample.snapshot.tenantId === tenantId);
  }

  async saveTriage(
    sample: Sample,
    _decision: TriageDecision,
    events: readonly AuditEvent[],
  ): Promise<Sample> {
    const key = this.key(sample.snapshot.tenantId, sample.snapshot.id);
    this.samples.set(key, sample);
    this.events.set(key, [...(this.events.get(key) ?? []), ...events]);
    return sample;
  }

  async getTimeline(tenantId: string, sampleId: string): Promise<readonly AuditEvent[]> {
    return this.events.get(this.key(tenantId, sampleId)) ?? [];
  }

  private key(tenantId: string, sampleId: string): string {
    return `${tenantId}:${sampleId}`;
  }
}
