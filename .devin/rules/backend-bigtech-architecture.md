---
trigger: model_decision
description: Monólito modular Fastify, Zod e Kysely do LabSystem
globs: labsystem_service/src/**/*.ts
---

# Backend LabSystem

- Node 24 LTS, Fastify 5, Zod 4, Kysely e PostgreSQL.
- `domain` não importa aplicação, infraestrutura ou HTTP.
- Casos de uso dependem de portas; implementações ficam em `infrastructure`.
- Validação HTTP usa `safeParse` e `ZodError.issues`.
- Tenant e ator vêm do contexto autenticado, nunca do body.
- Toda mutação recebe estratégia de idempotência antes de uso móvel.
- Auditoria e outbox são persistidas na mesma transação da mudança.
- Logs não incluem body, token, segredo ou evidência bruta.
- Migrations são forward-only e ficam em `migrations/`.
- Código novo precisa de teste de caminho feliz, regra de negócio e isolamento de tenant.
