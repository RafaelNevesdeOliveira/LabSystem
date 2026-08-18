import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthStorageService, type SessionUser } from './auth-storage.service';

interface LoginResponse {
  readonly data: {
    readonly accessToken: string;
    readonly expiresInSeconds: number;
    readonly user: SessionUser;
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(AuthStorageService);
  private readonly router = inject(Router);

  async login(email: string, password: string): Promise<void> {
    const response = await firstValueFrom(
      this.http.post<LoginResponse>(`${environment.apiBaseUrl}/auth/login`, { email, password }),
    );
    this.storage.setSession(response.data.accessToken, response.data.user);
  }

  async logout(): Promise<void> {
    this.storage.clear();
    await this.router.navigateByUrl('/login');
  }
}
