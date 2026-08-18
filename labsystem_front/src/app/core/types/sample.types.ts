export type SampleStatus =
  | 'PLANNED'
  | 'COLLECTING'
  | 'COLLECTED'
  | 'IN_TRANSIT'
  | 'IN_TRIAGE'
  | 'ACCEPTED'
  | 'QUARANTINED'
  | 'REJECTED'
  | 'RECEIVED_BY_LAB'
  | 'IN_ANALYSIS'
  | 'WAITING_REVIEW'
  | 'RELEASED'
  | 'ARCHIVED'
  | 'CANCELLED';

export interface DeviceMetadata {
  readonly deviceId: string;
  readonly appVersion: string;
  readonly capturedAtDevice: string;
  readonly receivedAtServer: string;
  readonly timeZone: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly locationAccuracyMeters: number;
}

export interface Sample {
  readonly id: string;
  readonly tenantId: string;
  readonly serviceOrderId: string;
  readonly sealNumber: string;
  readonly productCode: string;
  readonly status: SampleStatus;
  readonly deviceMetadata: DeviceMetadata;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface AuditEvent {
  readonly id: string;
  readonly eventType: string;
  readonly fromStatus: SampleStatus | null;
  readonly toStatus: SampleStatus;
  readonly actorId: string;
  readonly reason: string | null;
  readonly occurredAt: string;
}

export interface CreateSampleRequest {
  readonly serviceOrderId: string;
  readonly sealNumber: string;
  readonly productCode: string;
  readonly device: {
    readonly deviceId: string;
    readonly appVersion: string;
    readonly capturedAtDevice: string;
    readonly timeZone: string;
    readonly location: {
      readonly latitude: number;
      readonly longitude: number;
      readonly accuracyMeters: number;
    };
  };
}

export interface TriageRequest {
  readonly sealMatches: boolean;
  readonly containerIntact: boolean;
  readonly sufficientVolume: boolean;
  readonly reason: string | null;
}

export interface ApiResponse<T> {
  readonly data: T;
}
