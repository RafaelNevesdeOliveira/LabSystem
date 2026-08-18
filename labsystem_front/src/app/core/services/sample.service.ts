import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import type {
  ApiResponse,
  AuditEvent,
  CreateSampleRequest,
  Sample,
  TriageRequest,
} from '../types/sample.types';

@Injectable({ providedIn: 'root' })
export class SampleService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/samples`;

  async list(): Promise<readonly Sample[]> {
    return (await firstValueFrom(this.http.get<ApiResponse<readonly Sample[]>>(this.baseUrl))).data;
  }

  async create(request: CreateSampleRequest): Promise<Sample> {
    return (await firstValueFrom(this.http.post<ApiResponse<Sample>>(this.baseUrl, request))).data;
  }

  async triage(sampleId: string, request: TriageRequest): Promise<Sample> {
    return (
      await firstValueFrom(
        this.http.post<ApiResponse<Sample>>(`${this.baseUrl}/${sampleId}/triage`, request),
      )
    ).data;
  }

  async timeline(sampleId: string): Promise<readonly AuditEvent[]> {
    return (
      await firstValueFrom(
        this.http.get<ApiResponse<readonly AuditEvent[]>>(`${this.baseUrl}/${sampleId}/timeline`),
      )
    ).data;
  }
}
