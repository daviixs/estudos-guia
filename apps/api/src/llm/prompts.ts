import { LLM_PACK } from "../schemas/cards.js";
import type { FlashCard, StudyNote } from "../schemas/cards.js";
import {
  difficultyGuide,
  type PackDifficulty,
} from "../services/pack-difficulty.js";

/**
 * Prompts enxutos: o formato vem do Structured Output (JSON Schema / tool),
 * nao de um exemplo JSON colado no system.
 */

export function packSystemPrompt(difficulty: PackDifficulty = 1): string {
  return [
    "Voce gera cartoes de estudo a partir de notas Markdown.",
    `Produza exatamente ${LLM_PACK.openCount} perguntas abertas (kind=open, options=[]) e ${LLM_PACK.closedCount} fechadas (kind=closed, exatamente 4 options; referenceAnswer deve ser uma das options).`,
    "Perguntas em portugues, ancoradas no conteudo das notas do usuario.",
    difficultyGuide(difficulty),
    "A dificuldade deve ser sobre o material estudado — nao perguntas genericas nem trivia externa.",
    "Gabarito curto e objetivo para correcao.",
    "Nao invente fatos que nao estejam na nota.",
  ].join("\n");
}

export function packUserPrompt(
  note: StudyNote,
  difficulty: PackDifficulty = 1,
): string {
  return [
    `Titulo: ${note.title}`,
    `Origem: ${note.sourcePath}`,
    `Pasta do dia: ${note.dayFolder}`,
    `Nivel de dificuldade pedido: ${difficulty}/5`,
    difficultyGuide(difficulty),
    "Conteudo:",
    note.body,
  ].join("\n");
}

export function gradeSystemPrompt(): string {
  return [
    "Voce avalia a resposta de um estudante a um cartao de revisao.",
    "again = errado ou vazio; hard = parcial; good = correto; easy = correto e conciso.",
    "Seja justo com sinonimos; nao exija copia literal do gabarito.",
    "Feedback curto em portugues.",
  ].join("\n");
}

export function gradeUserPrompt(card: FlashCard, userAnswer: string): string {
  return [
    `Tipo: ${card.kind}`,
    `Pergunta: ${card.question}`,
    `Gabarito: ${card.referenceAnswer}`,
    card.kind === "closed"
      ? `Opcoes: ${JSON.stringify(card.options)}`
      : null,
    `Resposta do aluno: ${userAnswer}`,
  ]
    .filter(Boolean)
    .join("\n");
}
