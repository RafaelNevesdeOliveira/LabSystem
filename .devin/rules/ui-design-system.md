---
trigger: model_decision
description: Design system inicial do LabSystem
globs: labsystem_front/src/**/*.scss, labsystem_front/src/**/*.html
---

# Interface LabSystem

- Usar tokens CSS globais para marca, superfícies, texto, borda, sucesso e perigo.
- Interface operacional deve priorizar legibilidade, contraste e velocidade de decisão.
- Status não depende apenas de cor; sempre exibir rótulo textual.
- Tabelas precisam de container com overflow horizontal em telas pequenas.
- Campos possuem `label`; erros devem ser associados de forma acessível.
- Botões críticos usam verbo e resultado claros.
- Layout responsivo a 760px; formulários e métricas passam para uma coluna.
- Não adicionar biblioteca visual sem decisão explícita e impacto no bundle avaliado.
