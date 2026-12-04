import {
  loadPomodoro,
  savePomodoro,
  settingsFromRow,
  type PomodoroRow,
} from "../db/repos/pomodoro.js";
import {
  DEFAULT_POMODORO_SETTINGS,
  formatDisplayTime,
  phaseSeconds,
  type PomodoroPhase,
  type PomodoroSettings,
  type PomodoroState,
} from "../schemas/pomodoro.js";
import { recordDayEvent } from "./day-log.js";
import { listStudyItems, moveStudyItem } from "./home.js";

type InternalState = {
  phase: PomodoroPhase;
  remainingSeconds: number;
  isRunning: boolean;
  selectedTaskId: string | null;
  completedFocusSessions: number;
  settings: PomodoroSettings;
  endsAtMs: number | null;
};

let state: InternalState | null = null;

function fromRow(row: PomodoroRow): InternalState {
  return {
    phase: row.phase,
    remainingSeconds: row.remainingSeconds,
    isRunning: row.isRunning,
    selectedTaskId: row.selectedTaskId,
    completedFocusSessions: row.completedFocusSessions,
    settings: settingsFromRow(row),
    endsAtMs: row.endsAtMs,
  };
}

function toRow(current: InternalState): PomodoroRow {
  return {
    focusMinutes: current.settings.focusMinutes,
    breakMinutes: current.settings.breakMinutes,
    phase: current.phase,
    remainingSeconds: current.remainingSeconds,
    isRunning: current.isRunning,
    selectedTaskId: current.selectedTaskId,
    completedFocusSessions: current.completedFocusSessions,
    endsAtMs: current.endsAtMs,
  };
}

function ensureState(): InternalState {
  if (!state) {
    state = fromRow(loadPomodoro());
  }
  return state;
}

function persist(): void {
  if (!state) return;
  savePomodoro(toRow(state));
}

function syncRemaining(now = Date.now()): void {
  const current = ensureState();
  if (!current.isRunning || current.endsAtMs == null) return;

  const left = Math.max(0, Math.ceil((current.endsAtMs - now) / 1000));
  current.remainingSeconds = left;

  if (left <= 0) {
    completePhase();
  }
}

function toPublic(now = Date.now()): PomodoroState {
  syncRemaining(now);
  const current = ensureState();
  const total = phaseSeconds(current.phase, current.settings);
  return {
    phase: current.phase,
    remainingSeconds: current.remainingSeconds,
    totalSeconds: total,
    isRunning: current.isRunning,
    selectedTaskId: current.selectedTaskId,
    completedFocusSessions: current.completedFocusSessions,
    settings: { ...current.settings },
    endsAt:
      current.endsAtMs != null
        ? new Date(current.endsAtMs).toISOString()
        : null,
    displayTime: formatDisplayTime(current.remainingSeconds),
  };
}

function pauseInternal(): void {
  const current = ensureState();
  if (current.isRunning && current.endsAtMs != null) {
    current.remainingSeconds = Math.max(
      0,
      Math.ceil((current.endsAtMs - Date.now()) / 1000),
    );
  }
  current.isRunning = false;
  current.endsAtMs = null;
}

function completePhase(): void {
  const current = ensureState();
  current.isRunning = false;
  current.endsAtMs = null;

  if (current.phase === "focus") {
    current.completedFocusSessions += 1;
    const task = current.selectedTaskId
      ? listStudyItems().find((item) => item.id === current.selectedTaskId)
      : undefined;
    recordDayEvent({
      kind: "pomodoro",
      title: task?.title ?? "Pomodoro",
      detail: `${current.settings.focusMinutes} min de foco`,
    });
    if (current.selectedTaskId) {
      moveStudyItem(current.selectedTaskId, "done");
    }
    current.phase = "shortBreak";
    current.remainingSeconds = phaseSeconds("shortBreak", current.settings);
  } else {
    current.phase = "focus";
    current.remainingSeconds = phaseSeconds("focus", current.settings);
  }
}

export function getPomodoroState(): PomodoroState {
  return toPublic();
}

export function updatePomodoroSettings(
  patch: Partial<PomodoroSettings>,
): PomodoroState {
  const current = ensureState();
  const next: PomodoroSettings = {
    focusMinutes: patch.focusMinutes ?? current.settings.focusMinutes,
    breakMinutes: patch.breakMinutes ?? current.settings.breakMinutes,
  };
  current.settings = next;

  if (!current.isRunning) {
    current.remainingSeconds = phaseSeconds(current.phase, next);
  }

  persist();
  return toPublic();
}

export function selectPomodoroTask(taskId: string | null): PomodoroState {
  const current = ensureState();
  if (taskId != null) {
    const item = listStudyItems().find((i) => i.id === taskId);
    if (!item) {
      throw Object.assign(new Error("task_not_found"), { status: 404 });
    }
    if (item.column === "done") {
      throw Object.assign(new Error("task_already_done"), { status: 400 });
    }
  }
  current.selectedTaskId = taskId;
  persist();
  return toPublic();
}

export function startPomodoro(): PomodoroState {
  syncRemaining();
  const current = ensureState();
  if (current.isRunning) return toPublic();

  if (current.phase === "focus" && !current.selectedTaskId) {
    throw Object.assign(new Error("select_task_required"), { status: 400 });
  }

  if (current.phase === "focus" && current.selectedTaskId) {
    const item = listStudyItems().find((i) => i.id === current.selectedTaskId);
    if (item?.column === "todo") {
      moveStudyItem(current.selectedTaskId, "doing");
    }
  }

  if (current.remainingSeconds <= 0) {
    current.remainingSeconds = phaseSeconds(current.phase, current.settings);
  }

  current.isRunning = true;
  current.endsAtMs = Date.now() + current.remainingSeconds * 1000;
  persist();
  return toPublic();
}

export function pausePomodoro(): PomodoroState {
  syncRemaining();
  pauseInternal();
  persist();
  return toPublic();
}

export function resetPomodoro(): PomodoroState {
  const current = ensureState();
  pauseInternal();
  current.remainingSeconds = phaseSeconds(current.phase, current.settings);
  persist();
  return toPublic();
}

/** Troca Foco/Pausa só com timer parado (tabs UI). Não conta sessão. */
export function setPomodoroPhase(phase: PomodoroPhase): PomodoroState {
  const current = ensureState();
  if (current.isRunning) {
    throw Object.assign(new Error("timer_running"), { status: 400 });
  }
  current.phase = phase;
  current.remainingSeconds = phaseSeconds(phase, current.settings);
  persist();
  return toPublic();
}

export function skipPomodoro(): PomodoroState {
  pauseInternal();
  completePhase();
  persist();
  return toPublic();
}

export function resetPomodoroAll(): PomodoroState {
  const settings = DEFAULT_POMODORO_SETTINGS;
  state = {
    phase: "focus",
    remainingSeconds: phaseSeconds("focus", settings),
    isRunning: false,
    selectedTaskId: null,
    completedFocusSessions: 0,
    settings: { ...settings },
    endsAtMs: null,
  };
  persist();
  return toPublic();
}
