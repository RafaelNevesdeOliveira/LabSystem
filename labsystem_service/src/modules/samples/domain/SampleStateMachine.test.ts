import { describe, expect, it } from 'vitest';
import { BusinessRuleError } from '../../../shared/errors/AppError';
import { SampleStateMachine } from './SampleStateMachine';

describe('SampleStateMachine', () => {
  const stateMachine = new SampleStateMachine();

  it('permite o fluxo de coleta até triagem aceita', () => {
    expect(stateMachine.canTransition('COLLECTED', 'IN_TRIAGE')).toBe(true);
    expect(stateMachine.canTransition('IN_TRIAGE', 'ACCEPTED')).toBe(true);
  });

  it('impede que uma amostra rejeitada volte ao fluxo', () => {
    expect(() => stateMachine.assertTransition('REJECTED', 'IN_TRIAGE')).toThrow(
      BusinessRuleError,
    );
  });

  it('considera repetição do mesmo estado idempotente', () => {
    expect(stateMachine.canTransition('COLLECTED', 'COLLECTED')).toBe(true);
  });
});
