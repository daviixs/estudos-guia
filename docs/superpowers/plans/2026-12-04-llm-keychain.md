# LLM Keychain + runtime key inject Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Guardar API keys LLM no macOS Keychain e injectá-las na API local só em memória, com `.env` como fallback de dev.

**Architecture:** Swift `KeychainStore` persiste por provider; Ajustes usa `SecureField` e chama `POST/DELETE /api/llm/keys`. A API mantém `runtimeKeyOverrides` em RAM e faz merge em `loadLlmConfig()` / `getLlmStatus()`, sem escrever a key em disco nem devolvê-la no JSON.

**Tech Stack:** Swift Security framework (Keychain), SwiftUI, Hono + Zod, TypeScript

**Spec:** [docs/superpowers/specs/2026-12-04-llm-keychain-design.md](../specs/2026-12-04-llm-keychain-design.md)

## Global Constraints

- Nunca logar nem retornar o valor da API key
- Nunca gravar key em `.env` a partir do app
- API assume localhost MVP (`127.0.0.1:8787`)
- Provider ids iguais ao catálogo existente (`openrouter`, `openai`, …)
- Commits só se o usuário pedir
- UI em português

## Review Focus

- Guardar key vazia é rejeitado (400); Keychain não grava string vazia
- Sem key em Keychain nem env → `fallbackToMock: true` e `configured: false`
- Key só no Keychain (sem env) → `configured: true` após `POST /api/llm/keys`
- `GET /api/llm/providers` nunca inclui substring da key
- Remover key (DELETE) faz o próximo resolve cair em mock se não houver env

## File map

| File | Responsibility |
|---|---|
| `apps/api/src/llm/runtime-keys.ts` | Overrides em RAM + set/clear |
| `apps/api/src/llm/config.ts` | Merge env + runtime overrides |
| `apps/api/src/llm/registry.ts` | Status `keySource` opcional |
| `apps/api/src/routes/llm.ts` | POST/DELETE `/keys` |
| `apps/api/src/llm/runtime-keys.test.ts` | Testes merge/clear |
| `apps/EstudosGuia/.../Services/KeychainStore.swift` | CRUD Keychain |
| `apps/EstudosGuia/.../Services/EstudosAPIClient.swift` | set/clear key |
| `apps/EstudosGuia/.../Features/Settings/SettingsView.swift` | UI SecureField |
| `apps/EstudosGuia/project.yml` + pbxproj | Incluir ficheiro novo se XcodeGen |
| `docs/screens/ajustes.md` + `docs/llm-providers.md` + `AGENTS.md` | Docs |

---

### Task 1: Runtime key overrides (API)

**Files:**
- Create: `apps/api/src/llm/runtime-keys.ts`
- Modify: `apps/api/src/llm/config.ts`
- Modify: `apps/api/src/routes/llm.ts`
- Modify: `apps/api/src/llm/registry.ts` (opcional `keySource`)
- Test: `apps/api/src/llm/runtime-keys.test.ts`

**Interfaces:**
- Produces:
  - `setRuntimeApiKey(provider: LlmProviderId, apiKey: string): void`
  - `clearRuntimeApiKey(provider: LlmProviderId): void`
  - `getRuntimeApiKeys(): Partial<Record<LlmProviderId, string>>`
  - `loadLlmConfig()` faz merge: `runtime[provider] ?? env[provider]`
  - Routes: `POST /api/llm/keys` body `{ provider, apiKey }`; `DELETE /api/llm/keys` body `{ provider }`
  - Responses: `getLlmStatus()` sem campo de key; pode incluir `keySource: "runtime" | "env" | "none"` por provider

- [ ] **Step 1: Write failing tests**

```ts
test("setRuntimeApiKey makes hasKey true even without env", () => {});
test("clearRuntimeApiKey removes override", () => {});
test("empty apiKey throws", () => {});
```

- [ ] **Step 2: Run tests — expect FAIL**

Run: `cd apps/api && npm test -- runtime-keys`  
Expected: FAIL module missing

- [ ] **Step 3: Implement `runtime-keys.ts` + merge in `loadLlmConfig`**

```ts
// merge
apiKeys[id] = getRuntimeApiKeys()[id] ?? envKeys[id]
```

POST validator: `provider` enum + `apiKey` string min 1.  
DELETE: clear override.  
Não logar `apiKey`.

- [ ] **Step 4: Extend `getLlmStatus` with `keySource` per provider (`runtime` | `env` | `none`)**

- [ ] **Step 5: Run tests PASS**

Run: `cd apps/api && npm test`  
Expected: PASS (incl. anki-sm2 existentes)

- [ ] **Step 6: Commit only if user asked**

---

### Task 2: KeychainStore (Swift)

**Files:**
- Create: `apps/EstudosGuia/EstudosGuia/Services/KeychainStore.swift`
- Modify: `apps/EstudosGuia/project.yml` (sources glob ou entry) + regenerar pbxproj **ou** adicionar ao `project.pbxproj` se o projeto não usar glob

**Interfaces:**
- Produces:
  - `enum KeychainStore`
  - `static func saveLLMKey(provider: String, key: String) throws`
  - `static func loadLLMKey(provider: String) throws -> String?`
  - `static func deleteLLMKey(provider: String) throws`
  - Service id: `com.estudosguia.llm.\(provider)`
  - Account: `api-key`
  - Accessibility: `kSecAttrAccessibleWhenUnlocked`

- [ ] **Step 1: Implement KeychainStore with save/load/delete**

Update existente: `SecItemUpdate` se `errSecDuplicateItem`, senão `SecItemAdd`.

- [ ] **Step 2: Add file to Xcode target**

Se `project.yml` lista ficheiros: incluir path. Run `xcodegen` se for o fluxo do repo.

- [ ] **Step 3: Build**

Run: `xcodebuild -scheme EstudosGuia -destination 'platform=macOS' build`  
Expected: SUCCESS

---

### Task 3: API client + Ajustes UI

**Files:**
- Modify: `apps/EstudosGuia/EstudosGuia/Services/EstudosAPIClient.swift`
- Modify: `apps/EstudosGuia/EstudosGuia/Features/Settings/SettingsView.swift`
- Modify: `apps/EstudosGuia/EstudosGuia/EstudosGuiaApp.swift` ou `HomeView` `.task` — sync keys no launch (opcional mas recomendado)

**Interfaces:**
- Consumes: `KeychainStore`, `POST/DELETE /api/llm/keys`
- Produces:
  - `api.setLLMKey(provider:key:)` / `api.clearLLMKey(provider:)`
  - Ajustes: SecureField + Guardar / Remover
  - No appear / após guardar: inject do Keychain → API; refresh status
  - Mensagens: “Key no Keychain · injectada na API” / “Sem key → mock”

- [ ] **Step 1: Client methods**

```swift
func setLLMKey(provider: String, apiKey: String) async throws -> APILLMStatus
func clearLLMKey(provider: String) async throws -> APILLMStatus
```

Decode `keySource` se adicionado ao status (opcional nos rows).

- [ ] **Step 2: Settings UI**

- SecureField binding local `@State draftKey` (não persistir draft em AppSettings)
- Botão Guardar: `KeychainStore.save` → `api.setLLMKey` → clear draft → refresh
- Botão Remover: `KeychainStore.delete` → `api.clearLLMKey` → refresh
- Texto de ajuda: key não vai para o git; `.env` só fallback dev

- [ ] **Step 3: On app/settings appear, for current provider: if Keychain has key, `setLLMKey`**

Evita mock após restart da API com key só no Keychain.

- [ ] **Step 4: Build + smoke manual**

Expected: Guardar → status `configured: true`; Remover → mock se sem env

---

### Task 4: Docs

**Files:**
- Modify: `docs/screens/ajustes.md`
- Modify: `docs/llm-providers.md`
- Modify: `AGENTS.md` (Keychain como caminho de produto; `.env` = fallback)

- [ ] **Step 1: Documentar fluxo Keychain → POST /api/llm/keys → RAM**

- [ ] **Step 2: Atualizar “Ainda aberto” se Keychain estava listado como gap**

---

## Ordem

1 → 2 → 3 → 4

## Fora deste plano

- Binding TLS / auth na API além de localhost
- Keychain Access Group / iCloud sync
- Chamadas LLM diretas do Swift sem Hono
