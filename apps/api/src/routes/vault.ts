import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { Context } from "hono";
import { setVaultRootBodySchema } from "../schemas/vault.js";
import {
  getVaultStatus,
  listMarkdownInDay,
  listRootMarkdown,
  listVaultDays,
  readVaultAsset,
  readVaultNote,
  setVaultRoot,
} from "../services/vault.js";

export const vaultRoutes = new Hono();

function handleError(err: unknown, c: Context) {
  if (err && typeof err === "object" && "status" in err && "message" in err) {
    const status = Number((err as { status: number }).status) || 500;
    const message = String((err as { message: string }).message);
    if (status === 404) return c.json({ error: message }, 404);
    if (status === 400) return c.json({ error: message }, 400);
    return c.json({ error: message }, 500);
  }
  throw err;
}

/** Status da pasta raiz configurada (env ou runtime). */
vaultRoutes.get("/status", async (c) => c.json(await getVaultStatus()));

/**
 * Define / troca a pasta do vault no PC do usuário.
 * Body: `{ "rootPath": "/caminho/absoluto/Estudos" }`
 */
vaultRoutes.patch(
  "/root",
  zValidator("json", setVaultRootBodySchema),
  async (c) => {
    const { rootPath } = c.req.valid("json");
    const resolved = setVaultRoot(rootPath);
    const status = await getVaultStatus();
    return c.json({ ...status, rootPath: resolved });
  },
);

/** Pastas do dia (`DD-MM-YY` ou `DD-MM-YYYY`). */
vaultRoutes.get("/days", async (c) => {
  try {
    return c.json(await listVaultDays());
  } catch (err) {
    return handleError(err, c);
  }
});

/** `.md` na raiz do vault (ex.: Welcome.md). */
vaultRoutes.get("/files", async (c) => {
  try {
    return c.json(await listRootMarkdown());
  } catch (err) {
    return handleError(err, c);
  }
});

/** `.md` dentro de uma pasta do dia. */
vaultRoutes.get("/days/:day/files", async (c) => {
  try {
    const day = c.req.param("day");
    return c.json(await listMarkdownInDay(day));
  } catch (err) {
    return handleError(err, c);
  }
});

/**
 * Lê o conteúdo de um `.md`.
 * Query: `?path=10-11-2026/WebHook.md` (relativo à raiz do vault).
 */
vaultRoutes.get("/note", async (c) => {
  try {
    const relative = c.req.query("path");
    if (!relative) {
      return c.json({ error: "missing_path_query" }, 400);
    }
    return c.json(await readVaultNote(relative));
  } catch (err) {
    return handleError(err, c);
  }
});

/**
 * Serve prints/imagens do vault (Obsidian `![[file.png]]` ou path relativo).
 * Query: `?name=Screenshot….png` ou `?path=pasta/arquivo.png`
 */
vaultRoutes.get("/asset", async (c) => {
  try {
    const name = c.req.query("name");
    const assetPath = c.req.query("path");
    if (!name && !assetPath) {
      return c.json({ error: "missing_name_or_path" }, 400);
    }
    const asset = await readVaultAsset({
      name: name ?? undefined,
      path: assetPath ?? undefined,
    });
    return new Response(new Uint8Array(asset.bytes), {
      status: 200,
      headers: {
        "Content-Type": asset.contentType,
        "Cache-Control": "private, max-age=60",
        "X-Vault-Relative-Path": asset.relativePath,
      },
    });
  } catch (err) {
    return handleError(err, c);
  }
});
