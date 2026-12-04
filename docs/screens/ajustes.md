# Tela: Ajustes

**Onde:** sidebar → tarefas → Ajustes  
**Papel:** configuração local do app (path, LLM, timers).

## O que faz

Centraliza preferências que o resto do app consome. Nada de sync em nuvem no MVP: tudo local na máquina do usuário.

## O que a tela deve oferecer

### Vault

- Path absoluto da raiz `ESTUDOS/` (configurável; nunca commitado com path pessoal).
- Validação: existe? tem pastas `DD-MM-YY`?
- Opcional: botão para escolher pasta no Finder.

### LLM

- Provedor (OpenRouter default; OpenAI, Anthropic, Gemini, Groq, DeepSeek, Mistral, Mock).
- API key no **Keychain** do Mac → inject `POST /api/llm/keys` (só RAM na API). `.env` = fallback de dev.
- SecureField + Guardar / Remover; status mostra `Keychain` / `.env` / sem key.
- Contrato fixo do pacote: sempre **3 perguntas abertas + 2 fechadas**.

### Sessão / SRS

- Preferências leves quando fecharmos o algoritmo (ex.: incluir só devidos, duração alvo).
- Critérios de correção (certo / parcial / errado) quando forem fechados.

### Pomodoro

- Duração do foco e da pausa (default 25 / 5).

### Sobre

- Versão do app; link para docs internos se útil.

## Fluxo desejado

1. Na primeira abertura, pedir path de `ESTUDOS/` (e depois a key da LLM).
2. Salvar localmente.
3. Home / ESTUDOS / Cards passam a usar essas configs.

## Fora desta tela

- Listar notas do dia (ESTUDOS).
- Rodar sessão de revisão (Cards / Sessão).
- Marcar streak (Streak / Metas).

## Ainda aberto (não inventar como fechado)

- Qual provedor/modelo LLM.
- Detalhe do SRS (SM-2 vs lite).
- Critérios exatos de correção parcial.
