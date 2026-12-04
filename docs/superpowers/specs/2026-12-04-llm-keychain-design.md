# Spec: LLM API key no Keychain (Mac)

**Data:** 2026-12-04  
**Status:** pronto para plano

## Objetivo

Guardar a API key da LLM de forma segura no **macOS Keychain**, injectá-la na API local só em memória, e deixar `.env` como fallback de desenvolvimento.

## Fluxo

```
Ajustes (SecureField)
  → Keychain (por provider)
  → POST /api/llm/keys  (só 127.0.0.1)
  → API: runtimeOverrides.apiKeys (RAM)
  → resolveLlmProvider()
```

## Regras de segurança

- Key **nunca** em UserDefaults, logs, SQLite, git ou resposta JSON completa.
- Status da API: só `configured: true|false` (já existe); nunca ecoar a key.
- Keychain: `kSecClassGenericPassword`, service `com.estudosguia.llm.<provider>`, accessible `WhenUnlocked`.
- DELETE limpa Keychain + override em memória.
- `.env` continua a funcionar se Keychain/override estiverem vazios (dev).

## Escopo

**In:** Keychain helper Swift, UI em Ajustes, endpoints set/clear key, merge no `loadLlmConfig` / registry, sync ao abrir Ajustes / app.

**Out:** iCloud Keychain sync, encriptar tráfego além de localhost, LLM direto do Swift sem API, rotação automática de keys.

## UX

- SecureField “API key” + “Guardar no Keychain” + “Remover”.
- Badge: Keychain / env / ausente (mock).
- Ao mudar provider no picker, carregar se há key nesse provider (sem mostrar o valor).
