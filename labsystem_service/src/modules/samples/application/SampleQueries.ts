import { NotFoundError } from '../../../shared/errors/AppError';
import type { Sample } from '../domain/Sample';
import type { AuditEvent, SampleRepository } from './SampleRepository';

export class SampleQueries {
  constructor(private readonly repository: SampleRepository) {}

  list(tenantId: string): Promise<readonly Sample[]> {
    return this.repository.list(tenantId);
  }

  async timeline(tenantId: string, sampleId: string): Promise<readonly AuditEvent[]> {
    const sample = await this.repository.findById(tenantId, sampleId);
    if (!sample) throw new NotFoundError('Amostra');
    return this.repository.getTimeline(tenantId, sampleId);
  }
}
