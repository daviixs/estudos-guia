import type { ReviewGrade } from "../schemas/cards.js";

export type CardQueue = "new" | "learning" | "review" | "relearning";

export type AnkiSm2Config = {
  /** Learning steps in minutes, e.g. [1, 10]. */
  learningStepsMinutes: number[];
  graduatingIntervalDays: number;
  easyIntervalDays: number;
  startingEase: number;
  easyBonus: number;
  hardFactor: number;
  intervalModifier: number;
  minimumEase: number;
  maximumIntervalDays: number;
  /** Fraction of prior interval kept after lapse (Anki default 0). */
  newInterval: number;
  relearningStepsMinutes: number[];
  lapseEasePenalty: number;
};

export const DEFAULT_ANKI_SM2_CONFIG: AnkiSm2Config = {
  learningStepsMinutes: [1, 10],
  graduatingIntervalDays: 1,
  easyIntervalDays: 4,
  startingEase: 2.5,
  easyBonus: 1.3,
  hardFactor: 1.2,
  intervalModifier: 1.0,
  minimumEase: 1.3,
  maximumIntervalDays: 36500,
  newInterval: 0,
  relearningStepsMinutes: [10],
  lapseEasePenalty: 0.2,
};

export type AnkiCardState = {
  queue: CardQueue;
  learningStep: number;
  lapses: number;
  intervalDays: number;
  ease: number;
  repetitions: number;
  dueDate: string;
};

function addMinutes(isoOrNow: Date, minutes: number): string {
  const d = new Date(isoOrNow.getTime());
  d.setUTCMinutes(d.getUTCMinutes() + minutes);
  return d.toISOString();
}

function addDays(isoOrNow: Date, days: number): string {
  const d = new Date(isoOrNow.getTime());
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}

function clampEase(ease: number, config: AnkiSm2Config): number {
  return Math.max(config.minimumEase, ease);
}

function clampInterval(days: number, config: AnkiSm2Config): number {
  return Math.min(config.maximumIntervalDays, Math.max(0, days));
}

function stepMinutes(
  steps: number[],
  index: number,
  fallback: number,
): number {
  if (steps.length === 0) return fallback;
  const safe = Math.max(0, Math.min(index, steps.length - 1));
  return steps[safe] ?? fallback;
}

function graduateToReview(
  card: AnkiCardState,
  intervalDays: number,
  now: Date,
  easeDelta: number,
  config: AnkiSm2Config,
): AnkiCardState {
  const interval = clampInterval(Math.max(1, intervalDays), config);
  return {
    ...card,
    queue: "review",
    learningStep: 0,
    intervalDays: interval,
    ease: clampEase(card.ease + easeDelta, config),
    repetitions: card.repetitions + 1,
    dueDate: addDays(now, interval),
  };
}

function scheduleLearningLike(
  card: AnkiCardState,
  grade: ReviewGrade,
  now: Date,
  config: AnkiSm2Config,
  steps: number[],
  mode: "learning" | "relearning",
): AnkiCardState {
  const step = Math.max(0, card.learningStep);

  switch (grade) {
    case "again":
      return {
        ...card,
        queue: mode,
        learningStep: 0,
        dueDate: addMinutes(now, stepMinutes(steps, 0, 1)),
      };
    case "hard": {
      const current = stepMinutes(steps, step, 1);
      const hardMinutes = Math.max(1, Math.round(current / 2));
      return {
        ...card,
        queue: mode,
        learningStep: step,
        dueDate: addMinutes(now, hardMinutes),
      };
    }
    case "good": {
      const nextStep = step + 1;
      if (nextStep < steps.length) {
        return {
          ...card,
          queue: mode,
          learningStep: nextStep,
          dueDate: addMinutes(now, stepMinutes(steps, nextStep, 10)),
        };
      }
      // Graduate / leave relearning
      if (mode === "relearning") {
        const interval = clampInterval(
          Math.max(1, card.intervalDays || config.graduatingIntervalDays),
          config,
        );
        return {
          ...card,
          queue: "review",
          learningStep: 0,
          intervalDays: interval,
          repetitions: card.repetitions + 1,
          dueDate: addDays(now, interval),
        };
      }
      return graduateToReview(
        card,
        config.graduatingIntervalDays,
        now,
        0,
        config,
      );
    }
    case "easy": {
      if (mode === "relearning") {
        const interval = clampInterval(
          Math.max(
            1,
            Math.round(
              Math.max(card.intervalDays, 1) *
                card.ease *
                config.easyBonus *
                config.intervalModifier,
            ),
          ),
          config,
        );
        return {
          ...card,
          queue: "review",
          learningStep: 0,
          intervalDays: interval,
          ease: clampEase(card.ease + 0.15, config),
          repetitions: card.repetitions + 1,
          dueDate: addDays(now, interval),
        };
      }
      return graduateToReview(
        card,
        config.easyIntervalDays,
        now,
        0.15,
        config,
      );
    }
  }
}

function scheduleReview(
  card: AnkiCardState,
  grade: ReviewGrade,
  now: Date,
  config: AnkiSm2Config,
): AnkiCardState {
  switch (grade) {
    case "again": {
      const kept = Math.round(card.intervalDays * config.newInterval);
      return {
        ...card,
        queue: "relearning",
        learningStep: 0,
        lapses: card.lapses + 1,
        ease: clampEase(card.ease - config.lapseEasePenalty, config),
        intervalDays: clampInterval(kept, config),
        dueDate: addMinutes(
          now,
          stepMinutes(config.relearningStepsMinutes, 0, 10),
        ),
      };
    }
    case "hard": {
      const base = Math.max(card.intervalDays, 1);
      const interval = clampInterval(
        Math.max(
          1,
          Math.round(base * config.hardFactor * config.intervalModifier),
        ),
        config,
      );
      return {
        ...card,
        queue: "review",
        intervalDays: interval,
        ease: clampEase(card.ease - 0.15, config),
        repetitions: card.repetitions + 1,
        dueDate: addDays(now, interval),
      };
    }
    case "good": {
      const base = Math.max(card.intervalDays, 1);
      const interval = clampInterval(
        Math.max(1, Math.round(base * card.ease * config.intervalModifier)),
        config,
      );
      return {
        ...card,
        queue: "review",
        intervalDays: interval,
        repetitions: card.repetitions + 1,
        dueDate: addDays(now, interval),
      };
    }
    case "easy": {
      const base = Math.max(card.intervalDays, 1);
      const interval = clampInterval(
        Math.max(
          1,
          Math.round(
            base * card.ease * config.easyBonus * config.intervalModifier,
          ),
        ),
        config,
      );
      return {
        ...card,
        queue: "review",
        intervalDays: interval,
        ease: clampEase(card.ease + 0.15, config),
        repetitions: card.repetitions + 1,
        dueDate: addDays(now, interval),
      };
    }
  }
}

/** Infer queue for legacy cards missing the field. */
export function inferQueue(card: {
  queue?: CardQueue | null;
  intervalDays: number;
  repetitions: number;
}): CardQueue {
  if (card.queue) return card.queue;
  if (card.intervalDays > 0 || card.repetitions > 0) return "review";
  return "new";
}

/**
 * Anki-style SM-2 scheduler (learning / review / relearning).
 * Pure: does not touch question text or ids.
 */
export function scheduleAnkiSm2(
  card: AnkiCardState,
  grade: ReviewGrade,
  now = new Date(),
  config: AnkiSm2Config = DEFAULT_ANKI_SM2_CONFIG,
): AnkiCardState {
  const queue = inferQueue(card);

  if (queue === "new" || queue === "learning") {
    const asLearning: AnkiCardState = {
      ...card,
      queue: queue === "new" ? "learning" : queue,
      learningStep: queue === "new" ? 0 : card.learningStep,
      ease: card.ease || config.startingEase,
    };
    return scheduleLearningLike(
      asLearning,
      grade,
      now,
      config,
      config.learningStepsMinutes,
      "learning",
    );
  }

  if (queue === "relearning") {
    return scheduleLearningLike(
      { ...card, queue: "relearning" },
      grade,
      now,
      config,
      config.relearningStepsMinutes,
      "relearning",
    );
  }

  return scheduleReview({ ...card, queue: "review" }, grade, now, config);
}
