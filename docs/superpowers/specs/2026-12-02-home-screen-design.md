# Design: Tela inicial (Home) — EstudosGuia

## Intent

A home do app macOS é o hub do dia de estudo: mostra se o mês está no ritmo, quais dias foram cumpridos, o que estudar (kanban) e o plano de hoje no estilo timeline da referência visual — com CTA para iniciar sessão (LLM + resposta escrita + SRS).

## Layout (macOS, janela larga)

```
┌──────────────────────────────────────────────────────────────────┐
│ EstudosGuia                                         ⚙ Settings   │
├────────────────────────────┬─────────────────────────────────────┤
│ Meta do mês                │ Calendário do mês                   │
│ anel/barra % dias estudados│ dias concluídos / falhos / hoje     │
├────────────────────────────┴─────────────────────────────────────┤
│ Kanban:  A estudar  │  Estudando  │  Feito                       │
├──────────────────────────────────────────────────────────────────┤
│ Seu plano de hoje                          0 de N · tempo estimado│
│ timeline vertical (revisões + blocos + sessões de cards)         │
├──────────────────────────────────────────────────────────────────┤
│ [▶ Iniciar sessão de estudos]              [Ver semana]          │
└──────────────────────────────────────────────────────────────────┘
```

## Visual

- Base clara, tipografia serif no título principal (como a referência), navy nos CTAs, azul só em links/ações secundárias.
- Timeline do plano de hoje: linha vertical + círculos (estilo da foto).
- Sem cards decorativos demais; kanban é o único lugar com “cartões” de interação (arrastar/status).

## Dados (MVP com mock)

- `DayStatus`: studied | missed | empty | today
- `StudyItem`: id, title, detail, column (todo/doing/done)
- `PlanEntry`: id, title, subtitle, kind (revisao/bloco/sessao), timeRange?
- Meta do mês = dias `studied` / dias decorridos no mês (ou dias com pasta em `ESTUDOS/DD-MM-YY` no futuro)

## Fora deste design

- Integração real com `ESTUDOS/` e LLM (próximas fases)
- iOS
