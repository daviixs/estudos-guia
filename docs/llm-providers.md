# Providers LLM (adapter pattern)

O backend de Cards não fala com um vendor fixo. Tudo passa por `LlmProvider`:

- `generatePack(note)` → sempre **3 abertas + 2 fechadas**
- `gradeAnswer(card, answer)` → `again | hard | good | easy` + feedback

## Structured Outputs (default)

O formato **não** depende de “responda JSON” no system prompt:

- OpenAI-compat / OpenRouter: `response_format: { type: "json_schema", json_schema: … }` (`apps/api/src/llm/structured-schemas.ts`)
- Anthropic: tool forçada com `input_schema`
- Se o modelo rejeitar `json_schema`, o client faz fallback para `json_object`
- Domínio (3+2, 4 opções) ainda é validado em `parse.ts`

System prompt fica só com regras pedagógicas.

## Default de produto

**OpenRouter** (`LLM_PROVIDER=openrouter`).

Um token → muitos modelos (OpenAI, Anthropic, Google, etc. atrás de uma API OpenAI-compatible). Sem `OPENROUTER_API_KEY`, a API usa **mock** (seguro em dev).

## Providers suportados (API token)

| ID | Nome | Auth env | API |
|---|---|---|---|
| `openrouter` | OpenRouter | `OPENROUTER_API_KEY` | OpenAI-compat |
| `openai` | OpenAI | `OPENAI_API_KEY` | OpenAI-compat |
| `anthropic` | Anthropic Claude | `ANTHROPIC_API_KEY` | Messages API |
| `google` | Google Gemini | `GOOGLE_API_KEY` | OpenAI-compat (Gemini) |
| `groq` | Groq | `GROQ_API_KEY` | OpenAI-compat |
| `deepseek` | DeepSeek | `DEEPSEEK_API_KEY` | OpenAI-compat |
| `mistral` | Mistral | `MISTRAL_API_KEY` | OpenAI-compat |
| `mock` | Mock local | — | sem rede |

O usuário escolhe o provider em **Ajustes**. A key fica no **Keychain** do Mac e é injectada na API (`POST /api/llm/keys`, só RAM). `.env` continua como fallback de desenvolvimento — nunca no git.

## Rotas

- `GET /api/llm/providers` — status, selecionado, `configured`, `keySource` (`runtime`|`env`|`none`) — **sem** ecoar a key
- `POST /api/llm/provider` — `{ "provider": "openrouter" }` (runtime)
- `POST /api/llm/keys` — `{ "provider", "apiKey" }` (RAM; vindo do Keychain)
- `DELETE /api/llm/keys` — `{ "provider" }` limpa override em RAM

## Código

```
apps/api/src/llm/
  types.ts              # LlmProvider
  catalog.ts            # metadados dos vendors
  registry.ts           # resolve adapter ativo
  openai-compatible.ts  # cliente Chat Completions
  adapters/
    mock.ts
    openai-compat-provider.ts  # OpenRouter, OpenAI, Groq, …
    anthropic.ts
```

Para adicionar um vendor novo OpenAI-compat: entrada no `catalog.ts` + key em `config.ts`. Anthropic/Gemini nativos = adapter próprio.
