# Design — Detalhe do dia no calendário

Aprovado: painel de vidro ao lado do calendário (opção 2).

## Intent

Clicar num dia do calendário na Home e ver o que aconteceu: kanban feito, revisões, metas cumpridas, foco/pomodoro.

## Layout

Topo direito: calendário (~320pt) + painel **DIA** (flex) quando há seleção.

## Comportamento

- Clique em dia do mês atual → seleciona e abre painel
- Mesmo dia de novo ou Fechar → limpa seleção
- Dias fora do mês: sem ação

## Dados

- `DayLog` por `startOfDay`: entradas (feito / revisão / nota) + contagem de pomodoros/minutos
- Metas: lidas do `StreakViewModel` pelo dia (não duplicar)
- Passado: mock alinhado aos dias `studied`
- Ao vivo: `move → done` e fim de pomodoro de foco gravam no log de hoje

## Fora de escopo

Persistência em disco / API de day-log (MVP em memória).
