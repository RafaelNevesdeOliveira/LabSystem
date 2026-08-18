import { randomUUID } from 'node:crypto';
import type { IUseCase } from '../../../application/IUseCase';
import { Sample } from '../domain/Sample';
import type { SampleRepository } from './SampleRepository';
import { createAuditEvent } from './audit-event';

export interface CreateSampleInput {
  readonly tenantId: string;
  readonly actorId: string;
  readonly serviceOrderId: string;
  readonly sealNumber: string;
  readonly productCode: string;
  readonly deviceId: string;
  readonly appVersion: string;
  readonly capturedAtDevice: Date;
  readonly timeZone: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly locationAccuracyMeters: number;
}

export class CreateSampleUseCase implements IUseCase<CreateSampleInput, Sample> {
  constructor(private readonly repository: SampleRepository) {}

  async execute(input: CreateSampleInput): Promise<Sample> {
    const now = new Date();
    const sample = new Sample({
      id: randomUUID(),
      tenantId: input.tenantId,
      serviceOrderId: input.serviceOrderId,
      sealNumber: input.sealNumber,
      productCode: input.productCode,
      status: 'COLLECTED',
      deviceMetadata: {
        deviceId: input.deviceId,
        appVersion: input.appVersion,
        capturedAtDevice: input.capturedAtDevice,
        receivedAtServer: now,
        timeZone: input.timeZone,
        latitude: input.latitude,
        longitude: input.longitude,
        locationAccuracyMeters: input.locationAccuracyMeters,
      },
      createdBy: input.actorId,
      createdAt: now,
      updatedAt: now,
    });
    return this.repository.create(
      sample,
      createAuditEvent({
        tenantId: input.tenantId,
        sampleId: sample.snapshot.id,
        eventType: 'sample.collected',
        fromStatus: null,
        toStatus: 'COLLECTED',
        actorId: input.actorId,
        occurredAt: now,
        metadata: { sealNumber: input.sealNumber },
      }),
    );
  }
}
