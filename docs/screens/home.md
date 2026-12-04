# Tela: Home

**Onde:** sidebar → tarefas → Home  
**Papel:** hub do dia de estudo.

## O que faz

Mostra, num único dashboard, se o mês está no ritmo, quais dias foram cumpridos, o plano de hoje e o que está em andamento no kanban. É o ponto de partida antes de focar (Pomodoro) ou revisar (Cards / Sessão).

## Blocos

### Progresso no mês

- Meta mensal (horas / dias / %).
- Resposta visual se o mês está em dia ou atrasado.

### Calendário

- Grade do mês atual.
- Dias estudados, falhos e o dia de hoje.
- No futuro, alinhado às pastas `ESTUDOS/DD-MM-YY` que tiveram estudo.

### Plano de hoje / Revisões

- Timeline do dia: revisões SRS, blocos de estudo, sessão de cards.
- CTA **Iniciar sessão** → abre Cards / Sessão com cartões devidos (ou pacote do dia).

### Kanban

- Colunas: **A estudar** → **Estudando** → **Feito**.
- Cartões de tarefa (título + detalhe); mover entre colunas.
- Alimenta o Pomodoro: só tarefas em *A estudar* / *Estudando* aparecem lá.

## Fluxo desejado

1. Abrir o app → Home.
2. Ver o que falta hoje (plano + kanban).
3. Ir para Pomodoro (foco numa tarefa) ou iniciar sessão de cards (recall).

## API (backend Hono)

Base: `http://127.0.0.1:8787` — ver [`apps/api/README.md`](../../apps/api/README.md).

- `GET /api/home` — dashboard (`?year=&month=` opcional)
  - calendário/progresso ← pastas do vault com `.md`
  - kanban ← SQLite
  - plano ← cards devidos (leve)
- `PATCH /api/home/kanban/:id` — mover card (`todo` | `doing` | `done`)

## Fora desta tela

- Editar path do vault ou API key (Ajustes).
- Gerar / corrigir perguntas LLM (Cards / Sessão).
- Criar metas de streak (Streak / Metas).
