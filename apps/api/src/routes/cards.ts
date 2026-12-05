import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { answerBodySchema } from "../schemas/cards.js";
import {
  answerCard,
  buildPackQueue,
  generatePack,
  getLibrary,
  listDue,
  resetCardsState,
} from "../services/cards.js";

export const cardsRoutes = new Hono();

const generatePackBodySchema = z.object({
  noteId: z.string().uuid().optional(),
  title: z.string().min(1).optional(),
  body: z.string().optional(),
  dayFolder: z.string().optional(),
});

/** Biblioteca + composição do pacote (3+2). */
cardsRoutes.get("/", (c) => c.json(getLibrary()));

/** Cartões devidos (sem gabarito). */
cardsRoutes.get("/due", (c) =>
  c.json({
    packComposition: getLibrary().packComposition,
    cards: listDue(),
  }),
);

/** Fila de sessão padrão: 3 abertas + 2 fechadas. */
cardsRoutes.get("/session/queue", (c) =>
  c.json({
    packComposition: getLibrary().packComposition,
    cards: buildPackQueue(),
  }),
);

/** Gera pacote 3+2 via adapter LLM (OpenRouter / mock / …). */
cardsRoutes.post(
  "/packs",
  zValidator("json", generatePackBodySchema),
  async (c) => {
    try {
      const body = c.req.valid("json");
      const pack = await generatePack(body);
      return c.json(pack, 201);
    } catch (err) {
      const message = err instanceof Error ? err.message : "pack_failed";
      const code =
        typeof err === "object" &&
        err !== null &&
        "status" in err &&
        (err as { status: unknown }).status === 400
          ? 400
          : 502;
      return c.json({ error: "generate_pack_failed", message }, code);
    }
  },
);

/** Só para desenvolvimento — regenera o seed. */
cardsRoutes.post("/reset", (c) => c.json(resetCardsState()));

/** Responde um cartão → grade (LLM adapter) + SRS. */
cardsRoutes.post(
  "/:id/answer",
  zValidator("json", answerBodySchema),
  async (c) => {
    const { id } = c.req.param();
    const { answer } = c.req.valid("json");
    try {
      const outcome = await answerCard(id, answer);
      if (!outcome) {
        return c.json({ error: "card_not_found", id }, 404);
      }
      return c.json({
        result: outcome.result,
        card: outcome.card,
        provider: outcome.provider,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "grade_failed";
      return c.json({ error: "grade_failed", message }, 502);
    }
  },
);
