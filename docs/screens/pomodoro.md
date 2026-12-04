# Tela: Pomodoro

**Onde:** sidebar → foco → Pomodoro  
**Papel:** bloco de foco cronometrado em cima de uma tarefa do kanban.

## O que faz

Timer estilo Pomodoro ligado ao kanban da Home: escolhe uma tarefa em *A estudar* ou *Estudando*, foca, e ao terminar o ciclo a tarefa pode ir para *Feito*.

## Blocos

Layout macOS em **duas colunas** (ref. estrutura Pomofocus + kanban ao lado), tema Liquid Glass:

### Coluna esquerda — timer

- Tabs **Foco / Pausa** (só troca com timer parado).
- Relógio Flip Disk Matrix (ref. 21st.dev), acento azul.
- CTA grande **INICIAR / PAUSAR**; Reset / Pular secundários.
- Caption `#sessão · tarefa ativa`.
- Lista **Tarefas** (A estudar + Estudando), barra lateral na selecionada.

### Coluna direita — kanban

- Três lanes (`A estudar` / `Estudando` / `Feito`).
- Clique seleciona para o ciclo; menu move entre colunas.

## Fluxo desejado

1. Na Home, colocar itens no kanban.
2. Abrir Pomodoro → escolher tarefa.
3. Iniciar foco → trabalhar.
4. Fim do foco → tarefa para **Feito** (ou manter em Estudando, conforme regra do MVP); entrar na pausa.
5. Repetir ou voltar à Home / Cards.

## API (backend Hono)

Base: `http://127.0.0.1:8787` — ver [`apps/api/README.md`](../../apps/api/README.md).

| Método | Path | Descrição |
|---|---|---|
| `GET` | `/api/pomodoro` | Estado (fase, remaining, settings) |
| `PATCH` | `/api/pomodoro/settings` | Trocar duração `{ "focusMinutes", "breakMinutes" }` |
| `POST` | `/api/pomodoro/select-task` | `{ "taskId": "<uuid>" \| null }` |
| `POST` | `/api/pomodoro/start` | Inicia (exige tarefa no foco) |
| `POST` | `/api/pomodoro/pause` | Pausa |
| `POST` | `/api/pomodoro/reset` | Zera a fase atual |
| `POST` | `/api/pomodoro/skip` | Completa fase (foco→pausa / pausa→foco) |

Defaults: foco **25** min, pausa **5** min — ambos configuráveis (1–180 / 1–60).

## Fora desta tela

- Gerar ou corrigir perguntas (Cards / Sessão).
- Marcar meta de “3 pomodoros” (Streak / Metas — o usuário marca; o timer só conta sessões).
