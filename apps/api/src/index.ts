import { config as loadEnv } from "dotenv";
import { serve } from "@hono/node-server";
import { app } from "./app.js";
import { initDb } from "./db/client.js";

loadEnv();
initDb();

const port = Number(process.env.PORT ?? 8787);

console.log(`estudos-guia api listening on http://127.0.0.1:${port}`);

serve({
  fetch: app.fetch,
  port,
  hostname: "127.0.0.1",
});
