# Tela: Streak / Metas

**Onde:** sidebar → tarefas → Streak / Metas  
**Papel:** consistência diária — criar metas e marcar o dia.

## O que faz

Permite definir hábitos/metas de estudo, marcar se o dia foi cumprido e acompanhar a sequência (streak). Não substitui o SRS dos cards; é motivação e disciplina em paralelo.

## Blocos

### Resumo

- Maior streak atual.
- Quantas metas foram cumpridas hoje.

### Lista de metas ativas

Para cada meta:

- Título e detalhe.
- Streak atual, meta semanal (dias por semana, 1–7), melhor marca.
- Ação **Marcar hoje** (liga/desliga conclusão do dia e recalcula streak).
- Editar ou arquivar.

### Nova meta / editar

- Título obrigatório.
- Detalhe opcional (ex.: “pelo menos uma sessão em ESTUDOS/DD-MM-YY”).
- Dias por semana alvo.

## Fluxo desejado

1. Criar meta (ex.: estudar todo dia, 3 pomodoros).
2. Ao cumprir o dia → **Marcar hoje**.
3. Acompanhar streak e ajustar metas quando precisar.

## API

| Método | Path | Descrição |
|---|---|---|
| `GET` | `/api/streak` | Resumo + metas |
| `POST` | `/api/streak/goals` | Criar |
| `PATCH` | `/api/streak/goals/:id` | Editar |
| `POST` | `/api/streak/goals/:id/archive` | Arquivar |
| `POST` | `/api/streak/goals/:id/toggle-today` | Marcar hoje |

Persistido em SQLite. Independente do calendário da Home (vault).

## Fora desta tela

- Timer de foco (Pomodoro).
- Sessão de perguntas (Cards / Sessão).
- Calendário da Home (vem das pastas do vault, não destas marcas).
