import { computed, Injectable, signal } from '@angular/core';

const ACCESS_TOKEN_KEY = 'labsystem.access-token';
const USER_KEY = 'labsystem.user';

export interface SessionUser {
  readonly id: string;
  readonly tenantId: string;
  readonly name: string;
  readonly email: string;
  readonly roles: readonly string[];
}

@Injectable({ providedIn: 'root' })
export class AuthStorageService {
  private readonly tokenSignal = signal<string | null>(this.readToken());
  private readonly userSignal = signal<SessionUser | null>(this.readUser());
  readonly token = this.tokenSignal.asReadonly();
  readonly user = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.tokenSignal() !== null);

  setSession(token: string, user: SessionUser): void {
    this.tokenSignal.set(token);
    this.userSignal.set(user);
    try {
      sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
      sessionStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      return;
    }
  }

  clear(): void {
    this.tokenSignal.set(null);
    this.userSignal.set(null);
    try {
      sessionStorage.removeItem(ACCESS_TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
    } catch {
      return;
    }
  }

  private readToken(): string | null {
    try {
      return sessionStorage.getItem(ACCESS_TOKEN_KEY);
    } catch {
      return null;
    }
  }

  private readUser(): SessionUser | null {
    try {
      const value = sessionStorage.getItem(USER_KEY);
      return value ? (JSON.parse(value) as SessionUser) : null;
    } catch {
      return null;
    }
  }
}
