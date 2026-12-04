# Design — SRS API-only + Plano de hoje real

Aprovado: opção **A** nos dois.

## SRS

- Online: só a API agenda (`scheduleCard` SM-2 lite) após `grade`; o Mac aplica o card devolvido.
- Offline: mesmo SM-2 lite no `SRSScheduler` Swift (fallback explícito).
- Não remarcar no cliente quando a API respondeu com sucesso.

## Plano de hoje

- Montado na API em `buildTodayPlan`:
  1. Sessão + revisões a partir de cards `dueDate ≤ agora`
  2. Blocos do kanban (`todo` + `doing`)
- Progresso: `revisões feitas hoje / (feitas hoje + devidas)` + contagem do kanban.
- Online: Home só exibe o plano do `GET /home`.
- Offline: Home remonta a mesma estrutura a partir dos cards locais + studyItems.
- Ao voltar para a aba Home, recarrega o dashboard (plano atualizado pós-sessão).
