# LabSystem

SaaS B2B para cadeia de custódia e rastreabilidade de inspeções industriais. O primeiro vertical slice cobre coleta, triagem e timeline de auditoria de amostras.

## Stack

- Node.js 24.17 LTS e TypeScript 6
- Fastify 5, Zod 4 e Kysely
- PostgreSQL com migrations SQL
- Angular 22 standalone, Signals e typed reactive forms
- Vitest 4

## Estrutura

```text
labsystem_service/
├── migrations/
└── src/
    ├── application/
    ├── config/
    ├── infrastructure/
    ├── interfaces/
    ├── modules/samples/
    └── shared/

labsystem_front/src/app/
├── core/
├── features/auth/
├── features/samples/
├── layout/
└── shared/
```

## Preparação

```bash
nvm use
cd labsystem_service && npm install
cd ../labsystem_front && npm install
```

O projeto exige Node `>=24.15 <25`. Os arquivos `.nvmrc` e `.node-version` fixam a versão 24.17.0.

## Backend em memória

Adequado para desenvolvimento e demonstração local sem PostgreSQL:

```bash
cd labsystem_service
cp .env.example .env
npm run dev
```

- API: `http://localhost:3000`
- OpenAPI: `http://localhost:3000/docs`
- Health: `http://localhost:3000/health`

O login sempre emite uma sessão JWT. Com `AUTH_ENABLED=false`, somente fora de produção, as rotas da API também permitem o ator local para facilitar testes técnicos. Produção exige `AUTH_ENABLED=true`, segredo com pelo menos 32 caracteres e alteração da senha administrativa padrão.

## Backend com PostgreSQL

```bash
docker compose up -d postgres
cd labsystem_service
```

Configurar `.env`:

```dotenv
DATABASE_MODE=postgres
DATABASE_URL=postgresql://labsystem:labsystem@localhost:5432/labsystem
```

Executar:

```bash
npm run migrate
npm run dev
```

## Frontend

```bash
cd labsystem_front
npm start
```

A aplicação estará em `http://localhost:4200` e consumirá `http://localhost:3000/api/v1`.

Credenciais iniciais de desenvolvimento, configuráveis em `labsystem_service/.env`:

```text
admin@labsystem.local
LabSystem@2026
```

Altere `ADMIN_EMAIL`, `ADMIN_PASSWORD` e `ADMIN_NAME` antes de disponibilizar o ambiente para terceiros.

## Endpoints atuais

| Método | Endpoint | Finalidade |
|---|---|---|
| GET | `/health` | saúde da aplicação |
| GET | `/docs` | documentação OpenAPI |
| POST | `/api/v1/auth/login` | autenticar e emitir JWT com validade de 8 horas |
| GET | `/api/v1/samples` | listar amostras do tenant |
| POST | `/api/v1/samples` | registrar coleta sincronizada |
| POST | `/api/v1/samples/:sampleId/triage` | aceitar ou rejeitar na triagem |
| GET | `/api/v1/samples/:sampleId/timeline` | recuperar trilha de auditoria |

## Garantias implementadas

- isolamento por `tenantId` em todas as operações;
- lacre único por tenant e sem endpoint de alteração;
- máquina de estados explícita;
- rejeição automática diante de não conformidade;
- motivo obrigatório para rejeição;
- ator derivado da autenticação, não do body;
- evento de auditoria e outbox gravados na mesma transação da operação;
- request ID, logs sanitizados, CORS configurável e rate limiting;
- retry no frontend somente para métodos HTTP idempotentes.
- tela de login, sessão em `sessionStorage`, proteção de rotas e logout;
- shell responsivo com menu hamburger e identidade visual operacional.

GPS e horário do dispositivo são evidências reportadas pelo aparelho, não prova absoluta. O sistema também registra o horário de recebimento no servidor.

## Qualidade

```bash
cd labsystem_service && npm run check
cd ../labsystem_front && npm run check
cd ../labsystem_front && npm run build
```

## Próximos incrementos

1. refresh token, recuperação de senha e gestão de usuários;
2. papéis e permissões granulares;
3. evidências fotográficas no S3 com hash e manifesto;
4. sincronização offline móvel;
5. quarentena e override com segregação de função;
6. recebimento no laboratório e relógio de SLA;
7. worker da outbox, SES e integrações;
8. dashboards e dossiê PDF.
