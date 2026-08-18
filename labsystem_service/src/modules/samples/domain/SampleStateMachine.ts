import { BusinessRuleError } from '../../../shared/errors/AppError';
import type { SampleStatus } from './SampleStatus';

const ALLOWED_TRANSITIONS: Readonly<Record<SampleStatus, ReadonlySet<SampleStatus>>> = {
  PLANNED: new Set(['COLLECTING', 'CANCELLED']),
  COLLECTING: new Set(['COLLECTED', 'CANCELLED']),
  COLLECTED: new Set(['IN_TRANSIT', 'IN_TRIAGE', 'CANCELLED']),
  IN_TRANSIT: new Set(['IN_TRIAGE', 'CANCELLED']),
  IN_TRIAGE: new Set(['ACCEPTED', 'QUARANTINED', 'REJECTED']),
  ACCEPTED: new Set(['RECEIVED_BY_LAB']),
  QUARANTINED: new Set(['ACCEPTED', 'REJECTED']),
  REJECTED: new Set(),
  RECEIVED_BY_LAB: new Set(['IN_ANALYSIS']),
  IN_ANALYSIS: new Set(['WAITING_REVIEW']),
  WAITING_REVIEW: new Set(['RELEASED', 'IN_ANALYSIS']),
  RELEASED: new Set(['ARCHIVED']),
  ARCHIVED: new Set(),
  CANCELLED: new Set(),
};

export class SampleStateMachine {
  canTransition(from: SampleStatus, to: SampleStatus): boolean {
    return from === to || ALLOWED_TRANSITIONS[from].has(to);
  }

  assertTransition(from: SampleStatus, to: SampleStatus): void {
    if (!this.canTransition(from, to)) {
      throw new BusinessRuleError(`Transição de amostra não permitida: ${from} -> ${to}`, {
        from,
        to,
      });
    }
  }

  isTerminal(status: SampleStatus): boolean {
    return ALLOWED_TRANSITIONS[status].size === 0;
  }
}
