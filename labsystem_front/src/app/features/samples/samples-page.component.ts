import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ApiErrorService } from '../../core/services/api-error.service';
import { SampleService } from '../../core/services/sample.service';
import type { AuditEvent, CreateSampleRequest, Sample, TriageRequest } from '../../core/types/sample.types';
import { StatusPipe } from '../../shared/pipes/status.pipe';
import { MascaraLacreDirective } from '../../shared/directives/mascara-lacre.directive';

@Component({
  selector: 'app-samples-page',
  imports: [ReactiveFormsModule, DatePipe, StatusPipe, MascaraLacreDirective],
  templateUrl: './samples-page.component.html',
  styleUrl: './samples-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SamplesPageComponent {
  private readonly service = inject(SampleService);
  readonly errors = inject(ApiErrorService);
  readonly samples = signal<readonly Sample[]>([]);
  readonly selectedSample = signal<Sample | null>(null);
  readonly timeline = signal<readonly AuditEvent[]>([]);
  readonly locationState = signal<'idle' | 'capturing' | 'captured' | 'error'>('idle');
  readonly locationMessage = signal('Capture a localização para registrar a coleta.');
  readonly actionableSamples = computed(() =>
    this.samples().filter((sample) => ['COLLECTED', 'IN_TRANSIT'].includes(sample.status)),
  );
  readonly rejectedCount = computed(
    () => this.samples().filter((sample) => sample.status === 'REJECTED').length,
  );

  readonly createForm = new FormGroup({
    serviceOrderId: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.maxLength(80),
        Validators.pattern(/^[A-Za-z0-9._/-]+$/),
      ],
    }),
    sealNumber: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^[A-Z0-9-]+$/)],
    }),
    productCode: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    latitude: new FormControl(0, { nonNullable: true, validators: [Validators.min(-90), Validators.max(90)] }),
    longitude: new FormControl(0, { nonNullable: true, validators: [Validators.min(-180), Validators.max(180)] }),
    accuracyMeters: new FormControl(0, { nonNullable: true, validators: [Validators.min(0)] }),
  });

  readonly triageForm = new FormGroup({
    sampleId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    sealMatches: new FormControl(true, { nonNullable: true }),
    containerIntact: new FormControl(true, { nonNullable: true }),
    sufficientVolume: new FormControl(true, { nonNullable: true }),
    reason: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(500)] }),
  });

  constructor() {
    void this.reload();
  }

  async reload(): Promise<void> {
    this.errors.clear();
    this.samples.set(await this.service.list());
  }

  async createSample(): Promise<void> {
    if (this.createForm.invalid || this.locationState() !== 'captured') {
      this.createForm.markAllAsTouched();
      if (this.locationState() !== 'captured') {
        this.locationState.set('error');
        this.locationMessage.set('A localização atual é obrigatória para salvar a coleta.');
      }
      return;
    }
    const value = this.createForm.getRawValue();
    const request: CreateSampleRequest = {
      serviceOrderId: value.serviceOrderId.trim(),
      sealNumber: value.sealNumber.toUpperCase(),
      productCode: value.productCode,
      device: {
        deviceId: this.getDeviceId(),
        appVersion: '1.0.0',
        capturedAtDevice: new Date().toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        location: {
          latitude: value.latitude,
          longitude: value.longitude,
          accuracyMeters: value.accuracyMeters,
        },
      },
    };
    await this.service.create(request);
    this.createForm.reset({ latitude: 0, longitude: 0, accuracyMeters: 0 });
    this.locationState.set('idle');
    this.locationMessage.set('Capture a localização para registrar a coleta.');
    await this.reload();
  }

  captureCurrentLocation(): void {
    if (!('geolocation' in navigator)) {
      this.locationState.set('error');
      this.locationMessage.set('Este dispositivo não oferece acesso à localização.');
      return;
    }

    this.locationState.set('capturing');
    this.locationMessage.set('Obtendo sua localização atual…');

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        this.createForm.patchValue({
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracyMeters: coords.accuracy,
        });
        this.locationState.set('captured');
        this.locationMessage.set(`Localização capturada · precisão aproximada de ${Math.round(coords.accuracy)} m`);
      },
      (error) => {
        this.locationState.set('error');
        this.locationMessage.set(this.getLocationErrorMessage(error.code));
      },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 },
    );
  }

  async performTriage(): Promise<void> {
    if (this.triageForm.invalid) {
      this.triageForm.markAllAsTouched();
      return;
    }
    const value = this.triageForm.getRawValue();
    const hasNonConformity = !value.sealMatches || !value.containerIntact || !value.sufficientVolume;
    if (hasNonConformity && value.reason.trim().length < 3) {
      this.triageForm.controls.reason.setErrors({ required: true });
      return;
    }
    const request: TriageRequest = {
      sealMatches: value.sealMatches,
      containerIntact: value.containerIntact,
      sufficientVolume: value.sufficientVolume,
      reason: value.reason.trim() || null,
    };
    await this.service.triage(value.sampleId, request);
    this.triageForm.reset({
      sampleId: '',
      sealMatches: true,
      containerIntact: true,
      sufficientVolume: true,
      reason: '',
    });
    await this.reload();
  }

  async selectSample(sample: Sample): Promise<void> {
    this.selectedSample.set(sample);
    this.timeline.set(await this.service.timeline(sample.id));
  }

  private getDeviceId(): string {
    const key = 'labsystem.device-id';
    try {
      const current = localStorage.getItem(key);
      if (current) return current;
      const created = crypto.randomUUID();
      localStorage.setItem(key, created);
      return created;
    } catch {
      return crypto.randomUUID();
    }
  }

  private getLocationErrorMessage(code: number): string {
    if (code === 1) {
      return 'Permissão de localização negada. Libere o acesso no navegador e tente novamente.';
    }
    if (code === 2) {
      return 'Não foi possível determinar sua localização neste momento.';
    }
    return 'A captura demorou mais que o esperado. Vá para uma área aberta e tente novamente.';
  }
}
