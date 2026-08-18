import { ConflictError } from '../../../shared/errors/AppError';
import type { SampleStatus } from './SampleStatus';
import { SampleStateMachine } from './SampleStateMachine';

export interface DeviceMetadata {
  readonly deviceId: string;
  readonly appVersion: string;
  readonly capturedAtDevice: Date;
  readonly receivedAtServer: Date;
  readonly timeZone: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly locationAccuracyMeters: number;
}

export interface SampleProps {
  readonly id: string;
  readonly tenantId: string;
  readonly serviceOrderId: string;
  readonly sealNumber: string;
  readonly productCode: string;
  readonly status: SampleStatus;
  readonly deviceMetadata: DeviceMetadata;
  readonly createdBy: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export class Sample {
  private readonly stateMachine = new SampleStateMachine();

  constructor(private props: SampleProps) {}

  get snapshot(): SampleProps {
    return this.props;
  }

  transitionTo(status: SampleStatus, now = new Date()): void {
    this.stateMachine.assertTransition(this.props.status, status);
    this.props = { ...this.props, status, updatedAt: now };
  }

  assertSealNumber(sealNumber: string): void {
    if (sealNumber !== this.props.sealNumber) {
      throw new ConflictError('O número do lacre é imutável; cancele a coleta e crie uma nova');
    }
  }
}
