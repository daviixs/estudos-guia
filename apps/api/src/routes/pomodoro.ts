import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { Context } from "hono";
import {
  selectTaskBodySchema,
  setPhaseBodySchema,
  updatePomodoroSettingsSchema,
} from "../schemas/pomodoro.js";
import {
  getPomodoroState,
  pausePomodoro,
  resetPomodoro,
  resetPomodoroAll,
  selectPomodoroTask,
  setPomodoroPhase,
  skipPomodoro,
  startPomodoro,
  updatePomodoroSettings,
} from "../services/pomodoro.js";

export const pomodoroRoutes = new Hono();

function handleServiceError(err: unknown, c: Context) {
  if (err && typeof err === "object" && "status" in err && "message" in err) {
    const status = Number((err as { status: number }).status) || 500;
    const message = String((err as { message: string }).message);
    if (status === 404) return c.json({ error: message }, 404);
    if (status === 400) return c.json({ error: message }, 400);
    return c.json({ error: message }, 500);
  }
  throw err;
}

/** Estado atual (remaining recalculado se estiver rodando). */
pomodoroRoutes.get("/", (c) => c.json(getPomodoroState()));

/**
 * Altera duração do timer.
 * Body: `{ "focusMinutes": 25, "breakMinutes": 5 }` (parcial ok).
 */
pomodoroRoutes.patch(
  "/settings",
  zValidator("json", updatePomodoroSettingsSchema),
  (c) => {
    const patch = c.req.valid("json");
    return c.json(updatePomodoroSettings(patch));
  },
);

pomodoroRoutes.post(
  "/select-task",
  zValidator("json", selectTaskBodySchema),
  (c) => {
    try {
      const { taskId } = c.req.valid("json");
      return c.json(selectPomodoroTask(taskId));
    } catch (err) {
      return handleServiceError(err, c);
    }
  },
);

pomodoroRoutes.post(
  "/phase",
  zValidator("json", setPhaseBodySchema),
  (c) => {
    try {
      const { phase } = c.req.valid("json");
      return c.json(setPomodoroPhase(phase));
    } catch (err) {
      return handleServiceError(err, c);
    }
  },
);

pomodoroRoutes.post("/start", (c) => {
  try {
    return c.json(startPomodoro());
  } catch (err) {
    return handleServiceError(err, c);
  }
});

pomodoroRoutes.post("/pause", (c) => c.json(pausePomodoro()));

pomodoroRoutes.post("/reset", (c) => c.json(resetPomodoro()));

pomodoroRoutes.post("/skip", (c) => c.json(skipPomodoro()));

/** Dev: zera sessões e volta settings 25/5. */
pomodoroRoutes.post("/factory-reset", (c) => c.json(resetPomodoroAll()));
