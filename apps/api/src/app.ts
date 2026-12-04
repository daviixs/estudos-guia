import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { cardsRoutes } from "./routes/cards.js";
import { homeRoutes } from "./routes/home.js";
import { llmRoutes } from "./routes/llm.js";
import { pomodoroRoutes } from "./routes/pomodoro.js";
import { streakRoutes } from "./routes/streak.js";
import { vaultRoutes } from "./routes/vault.js";

export const app = new Hono();

app.use("*", logger());
app.use(
  "*",
  cors({
    origin: ["*"],
    allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type"],
  }),
);

app.get("/health", (c) => c.json({ ok: true, service: "estudos-guia-api" }));

app.route("/api/home", homeRoutes);
app.route("/api/cards", cardsRoutes);
app.route("/api/llm", llmRoutes);
app.route("/api/pomodoro", pomodoroRoutes);
app.route("/api/vault", vaultRoutes);
app.route("/api/streak", streakRoutes);

app.notFound((c) => c.json({ error: "not_found", path: c.req.path }, 404));

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: "internal_error", message: err.message }, 500);
});
