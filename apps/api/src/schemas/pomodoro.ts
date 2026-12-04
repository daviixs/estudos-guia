import { z } from "zod";

export const pomodoroPhaseSchema = z.enum(["focus", "shortBreak"]);

export const pomodoroSettingsSchema = z.object({
  /** Duração do foco em minutos (configurável). */
  focusMinutes: z.number().int().min(1).max(180),
  /** Duração da pausa em minutos (configurável). */
  breakMinutes: z.number().int().min(1).max(60),
});

export const updatePomodoroSettingsSchema = pomodoroSettingsSchema.partial().refine(
  (v) => v.focusMinutes !== undefined || v.breakMinutes !== undefined,
  { message: "informe focusMinutes e/ou breakMinutes" },
);

export const selectTaskBodySchema = z.object({
  taskId: z.string().uuid().nullable(),
});

export const setPhaseBodySchema = z.object({
  phase: pomodoroPhaseSchema,
});

export const pomodoroStateSchema = z.object({
  phase: pomodoroPhaseSchema,
  remainingSeconds: z.number().int().nonnegative(),
  totalSeconds: z.number().int().positive(),
  isRunning: z.boolean(),
  selectedTaskId: z.string().uuid().nullable(),
  completedFocusSessions: z.number().int().nonnegative(),
  settings: pomodoroSettingsSchema,
  /** ISO — quando o ciclo atual deve terminar (se rodando). */
  endsAt: z.string().datetime().nullable(),
  displayTime: z.string(),
});

export type PomodoroPhase = z.infer<typeof pomodoroPhaseSchema>;
export type PomodoroSettings = z.infer<typeof pomodoroSettingsSchema>;
export type PomodoroState = z.infer<typeof pomodoroStateSchema>;

export const DEFAULT_POMODORO_SETTINGS: PomodoroSettings = {
  focusMinutes: 25,
  breakMinutes: 5,
};

export function phaseSeconds(
  phase: PomodoroPhase,
  settings: PomodoroSettings,
): number {
  return phase === "focus"
    ? settings.focusMinutes * 60
    : settings.breakMinutes * 60;
}

export function formatDisplayTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
