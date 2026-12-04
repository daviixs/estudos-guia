import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import {
  createStudyItemBodySchema,
  studyColumnLabels,
  updateStudyItemBodySchema,
} from "../schemas/home.js";
import { getDayDetail } from "../services/day-log.js";
import {
  createStudyItem,
  deleteStudyItem,
  getHomeDashboard,
  listStudyItems,
  resetHomeStateAndReload,
  updateStudyItem,
} from "../services/home.js";

export const homeRoutes = new Hono();

/** Dashboard: calendário/progresso do vault + kanban SQLite + plano leve. */
homeRoutes.get("/", async (c) => {
  const yearRaw = c.req.query("year");
  const monthRaw = c.req.query("month");
  const year = yearRaw ? Number(yearRaw) : undefined;
  const month = monthRaw ? Number(monthRaw) : undefined;

  if (
    (yearRaw && (!Number.isFinite(year) || year! < 2000 || year! > 2100)) ||
    (monthRaw && (!Number.isFinite(month) || month! < 1 || month! > 12))
  ) {
    return c.json({ error: "invalid_year_or_month" }, 400);
  }

  return c.json(
    await getHomeDashboard({
      year,
      month,
    }),
  );
});

/** Detalhe do dia: eventos persistidos + metas + vault (A+B). */
homeRoutes.get("/day/:date", async (c) => {
  const { date } = c.req.param();
  const detail = await getDayDetail(date);
  if (!detail) {
    return c.json({ error: "invalid_date", date }, 400);
  }
  return c.json(detail);
});

homeRoutes.get("/kanban", (c) => {
  return c.json({
    items: listStudyItems(),
    columns: studyColumnLabels,
  });
});

homeRoutes.post(
  "/kanban",
  zValidator("json", createStudyItemBodySchema),
  (c) => {
    const body = c.req.valid("json");
    return c.json(createStudyItem(body), 201);
  },
);

homeRoutes.patch(
  "/kanban/:id",
  zValidator("json", updateStudyItemBodySchema),
  (c) => {
    const { id } = c.req.param();
    const patch = c.req.valid("json");
    const updated = updateStudyItem(id, patch);
    if (!updated) {
      return c.json({ error: "study_item_not_found", id }, 404);
    }
    return c.json(updated);
  },
);

homeRoutes.delete("/kanban/:id", (c) => {
  const { id } = c.req.param();
  if (!deleteStudyItem(id)) {
    return c.json({ error: "study_item_not_found", id }, 404);
  }
  return c.json({ ok: true, id });
});

homeRoutes.post("/reset", async (c) => {
  return c.json(await resetHomeStateAndReload());
});
