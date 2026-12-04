# Tela: Cards / Sessão

**Onde:** sidebar → foco → Cards / Sessão  
**Papel:** biblioteca de cartões + sessão de revisão com resposta escrita e correção LLM (SRS embutido).

## O que faz

Transforma notas do dia em prática ativa. A LLM gera um **pacote fixo** de perguntas; o usuário responde (digitando nas abertas); a LLM avalia; o resultado agenda a próxima revisão (inspirado no Anki, sem Anki oficial no MVP).

## Pacote LLM (fechado)

Cada geração a partir das notas (ou pacote de revisão) produz **exatamente 5 perguntas**:

| Tipo | Qtd | Comportamento |
|---|---|---|
| **Aberta** | **3** | Usuário digita a resposta; LLM avalia certo / parcial / errado + feedback curto |
| **Fechada** | **2** | Múltipla escolha A/B/C/D (1 correta); certo/errado |

A LLM **sempre** devolve 3 abertas + 2 fechadas — não 5 do mesmo tipo.

**Dificuldade (fechado):** cada novo pacote da mesma pasta do dia sobe o nível (1→5): mais exigente sobre o material das notas. A correção da LLM aplica-se ao **Anki SM-2** sem override manual no MVP.

## Blocos da tela

### Biblioteca

- Lista de cartões (pergunta, origem nota/data, status SRS, próxima revisão).
- Badges `ABERTA` / `FECHADA`.
- Resumo do pacote atual: `3 abertas · 2 fechadas`.
- Ações: iniciar pacote do dia, iniciar só devidos, (futuro) regenerar a partir do vault.

### Sessão de revisão

1. Mostra a pergunta.
2. **Aberta:** campo de texto → enviar → correção LLM.  
   **Fechada:** escolher alternativa → feedback imediato.
3. Mapeia resultado → **Anki SM-2** (learning `1m/10m`, review, lapse/relearning). A LLM escolhe Again/Hard/Good/Easy; o usuário não autoavalia.
4. Próximo cartão até fechar o pacote / fila.

### Origem

- Cartão rastreia nota (caminho + pasta `DD-MM-YY`).
- Geração usa o conteúdo dos `.md` do dia (via tela ESTUDOS / path em Ajustes).

## Fluxo desejado (produto)

1. Notas do dia em `ESTUDOS/DD-MM-YY/`.
2. Gerar pacote (3+2) via LLM.
3. Usuário responde escrevendo (abertas) ou escolhendo (fechadas).
4. LLM corrige.
5. SRS agenda próximas revisões.
6. Home “Iniciar sessão” / plano do dia entram nessa mesma tela.

## Fora desta tela

- Editar notas `.md` (vault / Obsidian).
- Timer Pomodoro.
- Configurar API key (Ajustes).

## API (backend Hono) — fatia 1

Base: `http://127.0.0.1:8787` — ver [`apps/api/README.md`](../../apps/api/README.md).

- `GET /api/cards` — biblioteca
- `GET /api/cards/due` — devidos
- `GET /api/cards/session/queue` — fila 3+2
- `POST /api/cards/packs` — gera pacote (`dayFolder` lê os `.md` do vault)
- `POST /api/cards/:id/answer` — responde + grade + SRS  
Persistência: SQLite em `apps/api/data/estudos-guia.sqlite`.

## Ainda aberto

- Provedor LLM e gabarito interno na criação do card.
- UI “próximo em Xm”; leech; FSRS (Anki SM-2 já fechado).
- Critérios finos de “parcial”.
