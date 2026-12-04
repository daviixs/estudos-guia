import { randomUUID } from "node:crypto";
import {
  LLM_PACK,
  type FlashCard,
  type StudyNote,
} from "../schemas/cards.js";

function dueNow(): string {
  return new Date().toISOString();
}

function baseCard(
  partial: Omit<
    FlashCard,
    | "id"
    | "intervalDays"
    | "ease"
    | "repetitions"
    | "dueDate"
    | "lastReviewedAt"
    | "lastUserAnswer"
    | "lastFeedback"
    | "queue"
    | "learningStep"
    | "lapses"
  > &
    Partial<
      Pick<
        FlashCard,
        | "intervalDays"
        | "ease"
        | "repetitions"
        | "dueDate"
        | "lastReviewedAt"
        | "lastUserAnswer"
        | "lastFeedback"
        | "queue"
        | "learningStep"
        | "lapses"
      >
    >,
): FlashCard {
  return {
    id: randomUUID(),
    intervalDays: 0,
    ease: 2.5,
    repetitions: 0,
    dueDate: dueNow(),
    lastReviewedAt: null,
    lastUserAnswer: null,
    lastFeedback: null,
    queue: "new",
    learningStep: 0,
    lapses: 0,
    ...partial,
  };
}

/** Seed inicial = 1 nota + pacote LLM 3 abertas + 2 fechadas. */
export function createCardsSeed(): { notes: StudyNote[]; cards: FlashCard[] } {
  const note: StudyNote = {
    id: randomUUID(),
    title: "SwiftUI + SRS",
    body: [
      "SwiftUI usa uma hierarquia de views declarativa.",
      "@State controla estado local da tela.",
      "SRS agenda revisoes pelo intervalo e facilidade.",
      "O vault diario fica em ESTUDOS/DD-MM-YY.",
    ].join("\n"),
    sourcePath: "ESTUDOS/02-12-26/swiftui.md",
    dayFolder: "02-12-26",
  };

  const open: FlashCard[] = [
    baseCard({
      kind: "open",
      question: "O que controla estado local de uma tela em SwiftUI?",
      referenceAnswer: "@State controla estado local da tela",
      options: [],
      noteId: note.id,
      sourcePath: note.sourcePath,
    }),
    baseCard({
      kind: "open",
      question: "Como o SwiftUI descreve a interface?",
      referenceAnswer: "Hierarquia de views declarativa",
      options: [],
      noteId: note.id,
      sourcePath: note.sourcePath,
    }),
    baseCard({
      kind: "open",
      question: "O que o SRS usa para remarcar um cartao?",
      referenceAnswer: "Intervalo e facilidade",
      options: [],
      noteId: note.id,
      sourcePath: note.sourcePath,
    }),
  ];

  const closed: FlashCard[] = [
    baseCard({
      kind: "closed",
      question: "Qual pasta diaria o app le no vault?",
      referenceAnswer: "ESTUDOS/DD-MM-YY",
      options: [
        "NOTES/YYYY-MM-DD",
        "ESTUDOS/DD-MM-YY",
        "VAULT/hoje",
        "OBSIDIAN/daily",
      ],
      noteId: note.id,
      sourcePath: note.sourcePath,
    }),
    baseCard({
      kind: "closed",
      question: "Quantas perguntas a LLM gera por pacote?",
      referenceAnswer: "3 abertas e 2 fechadas",
      options: [
        "5 abertas",
        "2 abertas e 3 fechadas",
        "3 abertas e 2 fechadas",
        "10 cloze",
      ],
      noteId: note.id,
      sourcePath: note.sourcePath,
    }),
  ];

  if (
    open.length !== LLM_PACK.openCount ||
    closed.length !== LLM_PACK.closedCount
  ) {
    throw new Error("seed pack must be 3 open + 2 closed");
  }

  return { notes: [note], cards: [...open, ...closed] };
}

/**
 * Mock de `generatePack(notes)` — sempre 3+2.
 * Depois vira adapter LLM com o mesmo shape.
 */
export function mockGeneratePack(note: StudyNote): FlashCard[] {
  const stamp = note.dayFolder || "hoje";
  const open: FlashCard[] = [
    baseCard({
      kind: "open",
      question: `Resuma a ideia central de "${note.title}".`,
      referenceAnswer: note.body.split("\n")[0] ?? note.title,
      options: [],
      noteId: note.id,
      sourcePath: note.sourcePath,
    }),
    baseCard({
      kind: "open",
      question: `Qual detalhe tecnico aparece nas notas de ${stamp}?`,
      referenceAnswer: note.body.split("\n")[1] ?? note.body,
      options: [],
      noteId: note.id,
      sourcePath: note.sourcePath,
    }),
    baseCard({
      kind: "open",
      question: "Como voce aplicaria isso numa sessao de revisao?",
      referenceAnswer: "Responder por escrito e agendar com SRS",
      options: [],
      noteId: note.id,
      sourcePath: note.sourcePath,
    }),
  ];

  const closed: FlashCard[] = [
    baseCard({
      kind: "closed",
      question: `De onde veio o pacote "${note.title}"?`,
      referenceAnswer: note.sourcePath,
      options: [
        note.sourcePath,
        "ESTUDOS/inbox.md",
        "sem origem",
        "AnkiConnect",
      ],
      noteId: note.id,
      sourcePath: note.sourcePath,
    }),
    baseCard({
      kind: "closed",
      question: "Quantas abertas e fechadas este pacote tem?",
      referenceAnswer: "3 abertas e 2 fechadas",
      options: [
        "1 aberta e 4 fechadas",
        "3 abertas e 2 fechadas",
        "5 fechadas",
        "2 abertas e 2 fechadas",
      ],
      noteId: note.id,
      sourcePath: note.sourcePath,
    }),
  ];

  return [...open, ...closed];
}
