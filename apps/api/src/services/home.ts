import { randomUUID } from "node:crypto";
import { createHomeState } from "../data/home-mock.js";
import {
  countStudyItems,
  deleteStudyItemRow,
  loadStudyItems,
  replaceStudyItems,
  upsertStudyItem,
} from "../db/repos/home.js";
import type {
  CreateStudyItemBody,
  HomeDashboard,
  PlanEntry,
  StudyColumn,
  StudyItem,
  UpdateStudyItemBody,
} from "../schemas/home.js";
import { getLibrary } from "./cards.js";
import { recordDayEvent } from "./day-log.js";
import {
  buildVaultCalendar,
  loadStudiedDateKeys,
} from "./home-calendar.js";

let studyItems: StudyItem[] = createHomeState().studyItems;
let hydrated = false;

function ensureHydrated(): void {
  if (hydrated) return;
  hydrated = true;

  if (countStudyItems() === 0) {
    replaceStudyItems(studyItems);
    return;
  }

  studyItems = loadStudyItems();
}

function isSameUtcDay(iso: string | null | undefined, now: Date): boolean {
  if (!iso) return false;
  const d = new Date(iso);
  return (
    d.getUTCFullYear() === now.getUTCFullYear() &&
    d.getUTCMonth() === now.getUTCMonth() &&
    d.getUTCDate() === now.getUTCDate()
  );
}

/** Plano real: cards devidos (SRS) + kanban ativo. */
export function buildTodayPlan(
  items: StudyItem[],
  now = new Date(),
): { entries: PlanEntry[]; progressLabel: string } {
  const library = getLibrary();
  const due = library.cards
    .filter((c) => new Date(c.dueDate).getTime() <= now.getTime())
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const reviewedToday = library.cards.filter((c) =>
    isSameUtcDay(c.lastReviewedAt, now),
  ).length;

  const queue = items.filter(
    (item) => item.column === "todo" || item.column === "doing",
  );

  const entries: PlanEntry[] = [];

  if (due.length > 0) {
    entries.push({
      id: randomUUID(),
      title: "Sessão de cards",
      subtitle: `${due.length} cartão(ões) devido(s) · pacote 3+2`,
      kind: "sessao",
      timeRange: null,
      isCollapsedGroup: false,
      collapsedCount: null,
    });

    for (const card of due.slice(0, 3)) {
      entries.push({
        id: card.id,
        title: "Revisão",
        subtitle: card.question,
        kind: "revisao",
        timeRange: null,
        isCollapsedGroup: false,
        collapsedCount: null,
      });
    }

    if (due.length > 3) {
      entries.push({
        id: randomUUID(),
        title: `mais ${due.length - 3} revisões`,
        subtitle: "",
        kind: "revisao",
        timeRange: null,
        isCollapsedGroup: true,
        collapsedCount: due.length - 3,
      });
    }
  }

  for (const item of queue) {
    entries.push({
      id: item.id,
      title: item.title,
      subtitle: `${item.detail} · ${item.column === "doing" ? "Estudando" : "A estudar"}`,
      kind: "bloco",
      timeRange: null,
      isCollapsedGroup: false,
      collapsedCount: null,
    });
  }

  const reviewTotal = reviewedToday + due.length;
  const reviewPart =
    reviewTotal === 0
      ? "Nenhuma revisão devida"
      : `${reviewedToday} de ${reviewTotal} revisões`;
  const kanbanPart =
    queue.length === 0
      ? "kanban vazio"
      : `${queue.length} no kanban`;
  const progressLabel = `${reviewPart} · ${kanbanPart}`;

  return { entries, progressLabel };
}

export async function getHomeDashboard(options?: {
  year?: number;
  month?: number;
  now?: Date;
}): Promise<HomeDashboard> {
  ensureHydrated();
  const now = options?.now ?? new Date();
  const year = options?.year ?? now.getFullYear();
  const month = options?.month ?? now.getMonth() + 1;

  const studiedKeys = await loadStudiedDateKeys();
  const calendar = buildVaultCalendar({
    year,
    month,
    now,
    studiedKeys,
  });
  const plan = buildTodayPlan(studyItems, now);

  return {
    monthTitle: calendar.monthTitle,
    monthGoal: calendar.goal,
    calendarDays: calendar.days,
    planProgressLabel: plan.progressLabel,
    planEntries: plan.entries,
    studyItems,
  };
}

export function listStudyItems(): StudyItem[] {
  ensureHydrated();
  return studyItems;
}

export function createStudyItem(input: CreateStudyItemBody): StudyItem {
  ensureHydrated();
  const item: StudyItem = {
    id: randomUUID(),
    title: input.title.trim(),
    detail: input.detail.trim() || "Sem detalhe",
    column: input.column,
  };
  studyItems = [item, ...studyItems];
  upsertStudyItem(item);
  return item;
}

export function updateStudyItem(
  id: string,
  patch: UpdateStudyItemBody,
): StudyItem | null {
  ensureHydrated();
  const index = studyItems.findIndex((item) => item.id === id);
  if (index < 0) return null;

  const current = studyItems[index];
  if (!current) return null;

  const previousColumn = current.column;
  const updated: StudyItem = {
    ...current,
    title: patch.title?.trim() || current.title,
    detail:
      patch.detail !== undefined
        ? patch.detail.trim() || "Sem detalhe"
        : current.detail,
    column: patch.column ?? current.column,
  };
  studyItems = [
    ...studyItems.slice(0, index),
    updated,
    ...studyItems.slice(index + 1),
  ];
  upsertStudyItem(updated);

  if (updated.column === "done" && previousColumn !== "done") {
    recordDayEvent({
      kind: "completedStudy",
      title: updated.title,
      detail: updated.detail,
    });
  }

  return updated;
}

export function moveStudyItem(
  id: string,
  column: StudyColumn,
): StudyItem | null {
  return updateStudyItem(id, { column });
}

export function deleteStudyItem(id: string): boolean {
  ensureHydrated();
  const next = studyItems.filter((item) => item.id !== id);
  if (next.length === studyItems.length) return false;
  studyItems = next;
  deleteStudyItemRow(id);
  return true;
}

/** Reinicia só o kanban mock (calendário continua vindo do vault). */
export function resetHomeState(now = new Date()): HomeDashboard {
  const mock = createHomeState(now);
  studyItems = mock.studyItems;
  replaceStudyItems(studyItems);
  hydrated = true;
  const plan = buildTodayPlan(studyItems, now);
  return {
    monthTitle: mock.monthTitle,
    monthGoal: mock.monthGoal,
    calendarDays: mock.calendarDays,
    planProgressLabel: plan.progressLabel,
    planEntries: plan.entries,
    studyItems,
  };
}

/** Prefer async dashboard real após reset. */
export async function resetHomeStateAndReload(
  now = new Date(),
): Promise<HomeDashboard> {
  resetHomeState(now);
  return getHomeDashboard({ now });
}
