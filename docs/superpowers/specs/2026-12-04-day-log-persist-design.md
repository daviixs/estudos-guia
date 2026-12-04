# Design — Day log persistido (A + toque de B)

Aprovado: eventos na API (A) + metas/vault derivados (B).

## Modelo

Tabela SQLite `day_events`:
- `id` UUID
- `day` TEXT `YYYY-MM-DD`
- `kind` `completedStudy` | `review` | `pomodoro` | `note`
- `title`, `detail`
- `created_at` ISO

## Escrita (append)

- Kanban → `done` → `completedStudy`
- Resposta de card (API) → `review`
- Fim de pomodoro foco → `pomodoro` (+ move done já gera completedStudy)

## Leitura

`GET /api/home/day/:date` (`YYYY-MM-DD`):
1. Eventos do dia
2. Metas com completion naquele day (derivado)
3. Notas `.md` do vault na pasta `DD-MM-YY` / `DD-MM-YYYY` (derivado)
4. Totais de foco a partir dos eventos `pomodoro`

## Cliente

- Clique no calendário → fetch day detail
- Offline → fallback memória local (comportamento atual)
