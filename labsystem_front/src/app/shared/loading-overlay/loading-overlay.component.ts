import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LoadingService } from '../../core/services/loading.service';

@Component({
  selector: 'app-loading-overlay',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading.isLoading()) {
      <div class="loading" role="status" aria-live="polite">
        <span class="spinner" aria-hidden="true"></span>
        Processando…
      </div>
    }
  `,
  styles: `
    .loading { position: fixed; inset: auto 1.25rem 1.25rem auto; z-index: 1000; display: flex;
      align-items: center; gap: .6rem; padding: .75rem 1rem; border: 1px solid var(--border);
      border-radius: .75rem; background: var(--surface); box-shadow: var(--shadow); color: var(--text); }
    .spinner { width: 1rem; height: 1rem; border: 2px solid var(--border); border-top-color: var(--brand);
      border-radius: 50%; animation: spin .8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `,
})
export class LoadingOverlayComponent {
  readonly loading = inject(LoadingService);
}
