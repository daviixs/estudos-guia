import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  DEFAULT_ANKI_SM2_CONFIG,
  scheduleAnkiSm2,
  type AnkiCardState,
} from "./anki-sm2.js";

function freshCard(partial: Partial<AnkiCardState> = {}): AnkiCardState {
  return {
    queue: "new",
    learningStep: 0,
    lapses: 0,
    intervalDays: 0,
    ease: 2.5,
    repetitions: 0,
    dueDate: new Date("2026-12-04T12:00:00.000Z").toISOString(),
    ...partial,
  };
}

const now = new Date("2026-12-04T12:00:00.000Z");

describe("scheduleAnkiSm2 learning", () => {
  test("new card Again schedules first learning step (~1m)", () => {
    const next = scheduleAnkiSm2(freshCard(), "again", now);
    assert.equal(next.queue, "learning");
    assert.equal(next.learningStep, 0);
    assert.equal(
      next.dueDate,
      new Date("2026-12-04T12:01:00.000Z").toISOString(),
    );
  });

  test("new card Good advances 1m → 10m", () => {
    const afterFirst = scheduleAnkiSm2(freshCard(), "good", now);
    assert.equal(afterFirst.queue, "learning");
    assert.equal(afterFirst.learningStep, 1);
    assert.equal(
      afterFirst.dueDate,
      new Date("2026-12-04T12:10:00.000Z").toISOString(),
    );

    const afterSecond = scheduleAnkiSm2(afterFirst, "good", now);
    assert.equal(afterSecond.queue, "review");
    assert.equal(afterSecond.intervalDays, 1);
  });

  test("Good on last learning step graduates to review intervalDays=1", () => {
    const onLastStep = freshCard({
      queue: "learning",
      learningStep: 1,
    });
    const next = scheduleAnkiSm2(onLastStep, "good", now);
    assert.equal(next.queue, "review");
    assert.equal(next.intervalDays, DEFAULT_ANKI_SM2_CONFIG.graduatingIntervalDays);
    assert.equal(
      next.dueDate,
      new Date("2026-12-05T12:00:00.000Z").toISOString(),
    );
  });

  test("Easy on learning graduates to review intervalDays=4", () => {
    const next = scheduleAnkiSm2(freshCard({ queue: "learning" }), "easy", now);
    assert.equal(next.queue, "review");
    assert.equal(next.intervalDays, DEFAULT_ANKI_SM2_CONFIG.easyIntervalDays);
    assert.equal(
      next.dueDate,
      new Date("2026-12-08T12:00:00.000Z").toISOString(),
    );
  });
});

describe("scheduleAnkiSm2 review / lapse", () => {
  test("review Again enters relearning 10m and zeros interval", () => {
    const review = freshCard({
      queue: "review",
      intervalDays: 10,
      repetitions: 3,
      ease: 2.5,
      lapses: 0,
    });
    const next = scheduleAnkiSm2(review, "again", now);
    assert.equal(next.queue, "relearning");
    assert.equal(next.learningStep, 0);
    assert.equal(next.lapses, 1);
    assert.equal(next.intervalDays, 0);
    assert.equal(next.ease, 2.3);
    assert.equal(
      next.dueDate,
      new Date("2026-12-04T12:10:00.000Z").toISOString(),
    );
  });

  test("relearning Good returns to review", () => {
    const relearning = freshCard({
      queue: "relearning",
      learningStep: 0,
      intervalDays: 0,
      lapses: 1,
      repetitions: 3,
    });
    const next = scheduleAnkiSm2(relearning, "good", now);
    assert.equal(next.queue, "review");
    assert.equal(next.intervalDays, 1);
  });
});
