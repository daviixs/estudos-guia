# Spec: API na VPS + vault no Mac

**Data:** 2026-12-04  
**Status:** aprovado (desenho alinhado com o usuário)

## Problema

O app Mac aponta para `http://127.0.0.1:8787` e a API lê o vault pelo path local. O backend já está no Coolify (`recall-api`), mas:

1. A API escuta só `127.0.0.1` → não serve tráfego Docker/proxy.
2. Path `ESTUDOS/` do Mac não existe na VPS.
3. Produto precisa de API sempre ligada, sem depender de `npm run dev` no laptop.

## Decisão

- **API** roda na VPS (Coolify), URL pública `https://api.recall.davixs.com.br`.
- **Vault** permanece no Mac. A API na VPS **não** abre disco do usuário.
- Para gerar pack LLM: o Mac lê os `.md` do dia e envia o contexto no body do `POST /api/cards/packs`.
- SQLite (kanban, cards, SRS, streak, pomodoro) e adapters LLM ficam na VPS (volume persistente).
- Keys LLM: Keychain no Mac → `POST /api/llm/keys` (RAM na API), como já definido.

## Fora de escopo

- Sync do vault inteiro para a VPS.
- Multi-usuário / auth.
- Mudanças na landing (`recall.davixs.com.br`).

## Contrato de geração de pack

`POST /api/cards/packs` passa a exigir contexto do cliente quando não há vault no server:

```json
{
  "dayFolder": "04-12-2026",
  "title": "Notas 04-12-2026",
  "body": "# nota-a.md\n...\n---\n# nota-b.md\n..."
}
```

- Se `body` vier preenchido → gera a partir do body (fonte `client_day` / equivalente a manual com dayFolder).
- Se só `dayFolder` e a API tiver vault configurado localmente (dev) → comportamento legado de ler disco (opcional, só fallback de desenvolvimento).
- Na VPS de produto: sem `ESTUDOS_ROOT`; pack sem `body` → 400 claro.

## Home / calendário / day detail

Rotas que hoje listam pastas do vault no disco da API passam a:

- Aceitar que vault remoto vazio é normal na VPS, **ou**
- Receber do Mac metadados mínimos quando necessário (fase 1: calendário/progresso baseados em dados já persistidos na API + o que o Mac já envia ao gerar packs; vault UI no Mac continua lendo disco local).

Fase 1 deste plano: Vault UI no Mac **só local** (FileManager); API vault routes ficam para dev local ou retornam “não configurado” na VPS sem quebrar o resto do app.

## Defaults do app

- `AppSettings.apiBaseURL` default: `https://api.recall.davixs.com.br`
- Placeholder em Ajustes igual.
- Dev pode sobrescrever para `http://127.0.0.1:8787` manualmente.
