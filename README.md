<p align="center">
  <img src="docs/media/recall-logo.png" alt="ReCall" width="96">
</p>

<h1 align="center">ReCall</h1>

<p align="center"><b>App macOS que transforma notas do Obsidian em cartões de estudo com resposta escrita, correção por LLM e repetição espaçada.</b></p>

<p align="center">
  <a href="https://recall.davixs.com.br">Site</a> ·
  <a href="https://github.com/daviixs/recall/releases/latest">Download</a> ·
  <a href="#por-que-recall">Por quê</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#features">Features</a> ·
  <a href="#repositório">Repositório</a> ·
  <a href="docs/design/design.md">Design</a> ·
  <a href="https://github.com/daviixs/recall/issues">Issues</a>
</p>

<p align="center">
  <a href="https://recall.davixs.com.br"><b>recall.davixs.com.br</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/daviixs/recall/releases/download/v0.1.0/ReCall-0.1.0.dmg"><b>Baixar ReCall 0.1.0 (macOS)</b></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/platform-macOS%2014%2B-000000?logo=apple&logoColor=white" alt="macOS 14+">
  <img src="https://img.shields.io/badge/SwiftUI-6-F05138?logo=swift&logoColor=white" alt="SwiftUI">
  <img src="https://img.shields.io/badge/API-Hono-E36002" alt="Hono API">
  <img src="https://img.shields.io/badge/SRS-Anki%20SM--2-338CED" alt="Anki SM-2">
  <a href="https://github.com/daviixs/recall/stargazers"><img src="https://img.shields.io/github/stars/daviixs/recall?style=social" alt="GitHub stars"></a>
</p>

<p align="center">
  <img src="docs/media/readme-hero.png" alt="Home do ReCall: progresso do mês, plano de hoje com revisões devidas, calendário e kanban sobre fundo Liquid Glass" width="100%">
</p>

Você escreve notas `.md` em pastas por dia no vault (`ESTUDOS/DD-MM-YY`). O ReCall lê o dia, a LLM gera um pacote de perguntas (**3 abertas + 2 fechadas**), você **escreve** a resposta, a LLM **avalia** (`again` / `hard` / `good` / `easy`) e o app agenda o cartão com **Anki SM-2** — sem virar o card e sem autoavaliação clássica.

## Por que ReCall

- **Recall ativo, não só leitura.** Anotações do dia viram perguntas; a sessão exige resposta digitada.
- **LLM no fluxo, não no lugar do SRS.** Gera o pacote, corrige a resposta e devolve o grade; o app aplica o intervalo.
- **Vault local.** Caminho configurável para a raiz `ESTUDOS/`; o conteúdo fica no Mac, sem sync obrigatório.
- **Dashboard de estudo.** Home com progresso, calendário, plano de hoje, kanban, pomodoro, streaks e vault.

## Quick start

### 1. API

```bash
cd apps/api
cp .env.example .env   # OPENROUTER_API_KEY quando for usar LLM real; sem key → mock
npm install
npm run dev
```

Base: `http://127.0.0.1:8787`

### 2. App macOS

```bash
cd apps/ReCall
xcodegen generate
open ReCall.xcodeproj
```

No Xcode: rode o target **ReCall**. Em **ajustes**, aponte a raiz do vault (pasta `ESTUDOS/` com subpastas `DD-MM-YY` ou `DD-MM-YYYY`).

> Exemplos sanitizados: [`vault-samples/`](vault-samples). Nunca commite path pessoal nem API keys.

## Features

| Feature | Status | Notes |
| --- | --- | --- |
| Home (progresso, calendário, plano, kanban) | ✅ | Top nav + cards `glassEffect` / material; plano = cards devidos + kanban `todo`/`doing`. |
| Vault local `ESTUDOS/DD-MM-YY` | ✅ | Lê todos os `.md` do dia (concatenados) como contexto da LLM. |
| Pacote LLM 3+2 | ✅ | 3 abertas + 2 múltipla escolha; dificuldade 1–5 por pasta do dia. |
| Sessão com resposta escrita | ✅ | Usuário digita; LLM grade `again/hard/good/easy` sem override manual no MVP. |
| SRS Anki SM-2 | ✅ | Online na API (`scheduleCard`); offline no `SRSScheduler` (fallback). |
| Estudar / kanban | ✅ | Criar e editar itens que alimentam o kanban e o Pomodoro. |
| Pomodoro (`foco`) | ✅ | Timer Flip Disk Matrix; tarefas do kanban. |
| Streak / metas | ✅ | Criar, editar, marcar o dia e acompanhar streaks. |
| Cards / biblioteca | ✅ | Lista + sessão na aba `session`. |
| Providers LLM | ✅ | Default OpenRouter; também OpenAI, Anthropic, Gemini, Groq, DeepSeek, Mistral, Mock. Keys no Keychain (Mac) → API. |
| iOS | Fora do MVP | — |

## Repositório

| Path | O que é |
| --- | --- |
| [`apps/ReCall`](apps/ReCall) | App SwiftUI macOS (XcodeGen). |
| [`apps/api`](apps/api) | Backend Hono (Home, Cards, LLM, SRS, Pomodoro, Streak). |
| [`docs/design`](docs/design) | Design system Liquid Glass Insights. |
| [`docs/superpowers`](docs/superpowers) | Specs e planos. |
| [`vault-samples`](vault-samples) | Notas `.md` de exemplo (sanitizadas). |
| [`docs/media`](docs/media) | Assets do README (logo + hero). |

## Development

```bash
# API
cd apps/api && npm run typecheck && npm test

# App
cd apps/ReCall && xcodegen generate && open ReCall.xcodeproj
```

Visão de produto e regras para agentes: [`AGENTS.md`](AGENTS.md). Providers LLM: [`docs/llm-providers.md`](docs/llm-providers.md).

## Community

Bugs e ideias em [issues](https://github.com/daviixs/recall/issues). PRs são bem-vindos: rode typecheck/testes da API e abra o app no Xcode antes de mandar.
