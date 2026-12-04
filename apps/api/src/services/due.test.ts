import assert from "node:assert/strict";
import { describe, test } from "node:test";

function isDue(dueDate: string, now: Date): boolean {
  return new Date(dueDate).getTime() <= now.getTime();
}

describe("isDue timestamp", () => {
  const now = new Date("2026-12-04T12:00:00.000Z");

  test("true for dueDate 30s ago", () => {
    const due = new Date(now.getTime() - 30_000).toISOString();
    assert.equal(isDue(due, now), true);
  });

  test("false for dueDate 30s ahead", () => {
    const due = new Date(now.getTime() + 30_000).toISOString();
    assert.equal(isDue(due, now), false);
  });
});
