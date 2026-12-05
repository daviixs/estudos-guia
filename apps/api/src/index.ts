import { config as loadEnv } from "dotenv";
import { serve } from "@hono/node-server";
import { app } from "./app.js";
import { initDb } from "./db/client.js";

loadEnv();
initDb();

const port = Number(process.env.PORT ?? 8787);
const hostname = process.env.HOST ?? "0.0.0.0";

console.log(`ReCall api listening on http://${hostname}:${port}`);

serve({
  fetch: app.fetch,
  port,
  hostname,
});
