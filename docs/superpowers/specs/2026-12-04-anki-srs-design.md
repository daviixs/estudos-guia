# Spec: SRS estilo Anki (SM-2)

**Data:** 2026-12-04  
**Status:** aprovado para plano (produto)

## Objetivo

Substituir o SM-2 lite atual pelo **agendamento Anki clássico (SM-2)** no EstudosGuia.

## O que muda / o que não muda

| Mantém (produto) | Troca (algoritmo) |
|---|---|
| Usuário **escreve** a resposta | Learning steps (minutos) |
| LLM escolhe `again` / `hard` / `good` / `easy` | Review com ease + intervalos em dias |
| Sem botão manual Bom/Fácil no MVP | Lapse → relearning |
| Pacote 3+2, vault, etc. | Estado do cartão: new / learning / review / relearning |

**Fora de escopo:** FSRS, leech auto-suspend, sync Anki/`apkg`, decks múltiplos, override manual do grade.

## Defaults Anki (fechados neste MVP)

| Parâmetro | Valor |
|---|---|
| Learning steps | `1m`, `10m` |
| Graduating interval (Good no último step) | `1` dia |
| Easy interval (Easy ainda em learning) | `4` dias |
| Starting ease | `2.5` |
| Easy bonus | `1.3` |
| Hard factor (review) | `1.2` |
| Interval modifier | `1.0` |
| Minimum ease | `1.3` |
| Maximum interval | `36500` dias |
| New interval (após lapse) | `0` (zera intervalo longo) |
| Relearning steps | `10m` |
| Lapse ease penalty | `-0.20` |

## Mapeamento LLM → botões Anki

Inalterado: `again` / `hard` / `good` / `easy` da LLM alimentam o scheduler (como se o usuário tivesse carregado esses botões).

## Fonte de verdade

- **Online:** só a API agenda (`scheduleCard`).
- **Offline:** o mesmo algoritmo no Swift (`SRSScheduler`) como fallback.

## Due

- Em learning/relearning, `dueDate` é timestamp absoluto (`now + step`).
- Em review, `dueDate` = início do dia local + `intervalDays` (ou ISO + dias, alinhado ao código atual em UTC — documentar na implementação e testar).
