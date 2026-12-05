# ReCall API (Hono)

Backend TypeScript: **Home** + **Cards** + **adapters LLM**.

## Produção (VPS / Coolify)

URL de produto: `https://api.recall.davixs.com.br`

- Escuta `HOST=0.0.0.0` (Docker).
- SQLite em `DATA_DIR` (volume persistente, ex. `/app/data`).
- **Sem** `ESTUDOS_ROOT` na VPS — o Mac lê o vault local e envia o markdown do dia em `POST /api/cards/packs` (`body` + `dayFolder`).
- Keys LLM: Keychain no Mac → `POST /api/llm/keys` (RAM).

## Rodar (dev local)

```bash
cd apps/api
cp .env.example .env   # preencha OPENROUTER_API_KEY quando for usar LLM real
npm install
npm run dev
```

Base local: `http://127.0.0.1:8787` (sobrescreva a URL no app em Ajustes).

## LLM (fatia 2 — adapter + structured output)

Default de produto: **OpenRouter**. Sem key → **mock** automático.

Geração/correção usam **JSON Schema** (`response_format.json_schema`); Anthropic via tool `input_schema`.

Detalhes: [`docs/llm-providers.md`](../../docs/llm-providers.md)

| Método | Path | Descrição |
|---|---|---|
| `GET` | `/api/llm/providers` | Ativo, keys, catálogo |
| `POST` | `/api/llm/provider` | `{ "provider": "openrouter" \| "openai" \| … }` |

Providers: `openrouter`, `openai`, `anthropic`, `google`, `groq`, `deepseek`, `mistral`, `mock`.

## Rotas (Home)

Calendário/progresso = pastas do vault com `.md`. Kanban = SQLite. Plano = cards devidos.

| Método | Path | Descrição |
|---|---|---|
| `GET` | `/health` | Healthcheck |
| `GET` | `/api/home` | Dashboard (`?year=&month=` opcional) |
| `GET` | `/api/home/kanban` | Kanban |
| `PATCH` | `/api/home/kanban/:id` | Mover card |
| `POST` | `/api/home/reset` | Reset kanban mock |

## Rotas (Streak / Metas)

| Método | Path | Descrição |
|---|---|---|
| `GET` | `/api/streak` | Resumo + metas ativas |
| `POST` | `/api/streak/goals` | Criar meta |
| `PATCH` | `/api/streak/goals/:id` | Editar |
| `POST` | `/api/streak/goals/:id/archive` | Arquivar |
| `POST` | `/api/streak/goals/:id/toggle-today` | Marcar/desmarcar hoje |

## Rotas (Cards)

Pacote fixo: **3 abertas + 2 fechadas**. Geração/correção via adapter LLM.

| Método | Path | Descrição |
|---|---|---|
| `GET` | `/api/cards` | Biblioteca |
| `GET` | `/api/cards/due` | Devidos |
| `GET` | `/api/cards/session/queue` | Fila 3+2 |
| `POST` | `/api/cards/packs` | Gera pacote (LLM) |
| `POST` | `/api/cards/:id/answer` | Responde + grade + SRS |
| `POST` | `/api/cards/reset` | Reset seed |

## Rotas (Vault / ESTUDOS)

Path **configurável** por usuario (`ESTUDOS_ROOT` ou `PATCH /api/vault/root`). Aceita pastas `DD-MM-YY` e `DD-MM-YYYY`.

| Método | Path | Descrição |
|---|---|---|
| `GET` | `/api/vault/status` | Status da raiz |
| `PATCH` | `/api/vault/root` | `{ "rootPath": "/…/Estudos" }` |
| `GET` | `/api/vault/days` | Pastas do dia |
| `GET` | `/api/vault/files` | `.md` na raiz |
| `GET` | `/api/vault/days/:day/files` | `.md` do dia |
| `GET` | `/api/vault/note?path=` | Lê o markdown |
| `GET` | `/api/vault/asset?name=` | Serve print/imagem (`![[file.png]]`) |

## Rotas (Pomodoro)

Timer com duração **configurável** (default 25 / 5).

| Método | Path | Descrição |
|---|---|---|
| `GET` | `/api/pomodoro` | Estado atual |
| `PATCH` | `/api/pomodoro/settings` | `{ "focusMinutes": 25, "breakMinutes": 5 }` |
| `POST` | `/api/pomodoro/select-task` | `{ "taskId": "…" \| null }` |
| `POST` | `/api/pomodoro/start` | Inicia |
| `POST` | `/api/pomodoro/pause` | Pausa |
| `POST` | `/api/pomodoro/reset` | Reset da fase |
| `POST` | `/api/pomodoro/skip` | Pula / completa fase |
| `POST` | `/api/pomodoro/factory-reset` | Dev: 25/5 + zera sessões |

Ao terminar o foco, move a tarefa do kanban para `done`.

## Persistência (SQLite)

Arquivo: `apps/api/data/recall.sqlite` (gitignored; fallback legado `estudos-guia.sqlite`). Via `node:sqlite`.

Grava: settings (vault root), kanban, notes/cards + SRS, pomodoro.

`POST /api/cards/packs` com `{ "dayFolder": "10-11-2026" }` lê todos os `.md` daquele dia no vault e gera o pacote 3+2 (append na biblioteca).

## Próximo

- Cliente Swift: Home/Streak/Pomodoro na API
- Key no Keychain do Mac
- Auto-marcar streak quando houver pasta do dia (opcional)
