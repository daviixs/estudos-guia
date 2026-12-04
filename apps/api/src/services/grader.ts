import type { FlashCard, GradeResult } from "../schemas/cards.js";

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

function gradeClosed(userAnswer: string, reference: string): GradeResult {
  const answer = normalize(userAnswer);
  const ref = normalize(reference);
  if (!answer) {
    return { grade: "again", feedback: "Escolha uma alternativa." };
  }
  if (answer === ref) {
    return { grade: "good", feedback: "Alternativa correta." };
  }
  return {
    grade: "again",
    feedback: `Alternativa incorreta. Gabarito: ${reference}`,
  };
}

function gradeOpen(userAnswer: string, reference: string): GradeResult {
  const answer = normalize(userAnswer);
  const ref = normalize(reference);

  if (!answer) {
    return {
      grade: "again",
      feedback: "Resposta vazia. Tente escrever o essencial.",
    };
  }

  if (answer === ref || ref.includes(answer) || answer.includes(ref)) {
    const short = answer.length <= Math.max(12, Math.floor(ref.length / 2));
    return {
      grade: short ? "easy" : "good",
      feedback: short
        ? "Direto e correto. Intervalo maior."
        : "Bateu com o gabarito. Bom recall.",
    };
  }

  const answerTokens = new Set(answer.split(" ").filter(Boolean));
  const refTokens = new Set(ref.split(" ").filter(Boolean));
  let overlap = 0;
  for (const token of answerTokens) {
    if (refTokens.has(token)) overlap += 1;
  }
  const ratio = overlap / Math.max(refTokens.size, 1);

  if (ratio >= 0.45) {
    return {
      grade: "hard",
      feedback:
        "Parcialmente certo. Faltou precisao em relacao ao gabarito.",
    };
  }

  return {
    grade: "again",
    feedback: "Nao bateu com o gabarito. Revise e tente de novo em breve.",
  };
}

/** Mock do contrato de correção (futuro: adapter LLM). */
export function gradeAnswer(card: FlashCard, userAnswer: string): GradeResult {
  if (card.kind === "closed") {
    return gradeClosed(userAnswer, card.referenceAnswer);
  }
  return gradeOpen(userAnswer, card.referenceAnswer);
}
