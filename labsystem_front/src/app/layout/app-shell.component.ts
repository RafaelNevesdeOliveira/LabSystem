import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';
import { AuthStorageService } from '../core/auth/auth-storage.service';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent {
  private readonly auth = inject(AuthService);
  private readonly isMobile =
    typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches;
  readonly storage = inject(AuthStorageService);
  readonly menuOpen = signal(!this.isMobile);
  readonly initials = computed(() =>
    (this.storage.user()?.name ?? 'Usuário')
      .split(' ')
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase(),
  );

  closeOnMobile(): void {
    if (this.isMobile) this.menuOpen.set(false);
  }

  logout(): void {
    void this.auth.logout();
  }
}
