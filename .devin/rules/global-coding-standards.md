---
trigger: always_on
description: Padrões globais do workspace LabSystem
globs:
---

# Padrões globais

- Comunicação e textos de interface em português brasileiro; identificadores de código em inglês.
- TypeScript estrito, sem `any` em contratos ou casts usados apenas para silenciar o compilador.
- Ler o arquivo inteiro e buscar implementação existente antes de editar.
- Manter funções pequenas, nomes explícitos e early returns.
- Nunca inserir segredos, `.env`, tokens, dados de clientes ou evidências reais no repositório.
- Não registrar corpos de request, tokens ou arquivos nos logs.
- Commits atômicos e migrations forward-only.
- Mudanças precisam passar typecheck, testes e build proporcionais ao risco.
- Regras críticas pertencem ao domínio e são testadas independentemente de HTTP ou banco.
- Não copiar código proprietário de terceiros; adaptar apenas material cuja titularidade permita reutilização.
