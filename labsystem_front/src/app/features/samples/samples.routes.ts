import type { Routes } from '@angular/router';

export const SAMPLE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./samples-page.component').then((module) => module.SamplesPageComponent),
  },
];
