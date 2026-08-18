import type { IUseCase } from '../../../application/IUseCase';
import { NotFoundError } from '../../../shared/errors/AppError';
import type { Sample } from '../domain/Sample';
import { createAuditEvent } from './audit-event';
import type { SampleRepository, TriageDecision } from './SampleRepository';

export interface PerformTriageInput {
  readonly tenantId: string;
  readonly actorId: string;
  readonly sampleId: string;
  readonly sealMatches: boolean;
  readonly containerIntact: boolean;
  readonly sufficientVolume: boolean;
  readonly reason: string | null;
}

export class PerformTriageUseCase implements IUseCase<PerformTriageInput, Sample> {
  constructor(private readonly repository: SampleRepository) {}

  async execute(input: PerformTriageInput): Promise<Sample> {
    const sample = await this.repository.findById(input.tenantId, input.sampleId);
    if (!sample) throw new NotFoundError('Amostra');
    const initialStatus = sample.snapshot.status;
    const now = new Date();
    sample.transitionTo('IN_TRIAGE', now);
    const isConform = input.sealMatches && input.containerIntact && input.sufficientVolume;
    const outcome: TriageDecision['outcome'] = isConform ? 'ACCEPTED' : 'REJECTED';
    sample.transitionTo(outcome, now);
    const decision: TriageDecision = {
      outcome,
      sealMatches: input.sealMatches,
      containerIntact: input.containerIntact,
      sufficientVolume: input.sufficientVolume,
      reason: input.reason,
    };
    const events = [
      createAuditEvent({
        tenantId: input.tenantId,
        sampleId: input.sampleId,
        eventType: 'sample.triage.started',
        fromStatus: initialStatus,
        toStatus: 'IN_TRIAGE',
        actorId: input.actorId,
        occurredAt: now,
      }),
      createAuditEvent({
        tenantId: input.tenantId,
        sampleId: input.sampleId,
        eventType: outcome === 'ACCEPTED' ? 'sample.triage.accepted' : 'sample.triage.rejected',
        fromStatus: 'IN_TRIAGE',
        toStatus: outcome,
        actorId: input.actorId,
        reason: input.reason,
        occurredAt: now,
        metadata: {
          sealMatches: input.sealMatches,
          containerIntact: input.containerIntact,
          sufficientVolume: input.sufficientVolume,
        },
      }),
    ];
    return this.repository.saveTriage(sample, decision, events);
  }
}
