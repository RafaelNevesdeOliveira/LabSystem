---
trigger: model_decision
description: Padrões Angular 22 standalone do LabSystem
globs: labsystem_front/src/**/*.ts, labsystem_front/src/**/*.html, labsystem_front/src/**/*.scss
---

# Angular 22

- Componentes standalone, `ChangeDetectionStrategy.OnPush` e injeção com `inject()`.
- Signals para estado local; RxJS para HTTP e streams.
- Rotas de feature lazy-loaded.
- Formulários reativos estritamente tipados e mensagens acessíveis.
- Interceptors funcionais registrados em `app.config.ts`.
- Retry automático somente para GET, HEAD e OPTIONS.
- Usar `@if`, `@for` com `track` e `@switch`.
- Componentes de feature não são importados por outra feature; promover reutilizáveis a `shared`.
- Toda feature inclui testes Vitest e passa `npm run check`.
