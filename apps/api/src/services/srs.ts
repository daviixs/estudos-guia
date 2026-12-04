import type { FlashCard, ReviewGrade } from "../schemas/cards.js";
import {
  inferQueue,
  scheduleAnkiSm2,
  type AnkiCardState,
} from "./anki-sm2.js";

function toAnkiState(card: FlashCard): AnkiCardState {
  return {
    queue: inferQueue(card),
    learningStep: card.learningStep ?? 0,
    lapses: card.lapses ?? 0,
    intervalDays: card.intervalDays,
    ease: card.ease,
    repetitions: card.repetitions,
    dueDate: card.dueDate,
  };
}

/** Anki SM-2 — espelha `SRSScheduler` do app Swift (fallback offline). */
export function scheduleCard(
  card: FlashCard,
  grade: ReviewGrade,
  now = new Date(),
): FlashCard {
  const scheduled = scheduleAnkiSm2(toAnkiState(card), grade, now);
  return {
    ...card,
    queue: scheduled.queue,
    learningStep: scheduled.learningStep,
    lapses: scheduled.lapses,
    intervalDays: scheduled.intervalDays,
    ease: scheduled.ease,
    repetitions: scheduled.repetitions,
    dueDate: scheduled.dueDate,
    lastReviewedAt: now.toISOString(),
  };
}
