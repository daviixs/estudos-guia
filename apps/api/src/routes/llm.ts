import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import {
  getLlmStatus,
  listProviders,
  setActiveProvider,
} from "../llm/registry.js";
import {
  clearRuntimeApiKey,
  setRuntimeApiKey,
} from "../llm/runtime-keys.js";
import type { LlmProviderId } from "../llm/types.js";

export const llmRoutes = new Hono();

const providerIds = [
  "mock",
  "openrouter",
  "openai",
  "anthropic",
  "google",
  "groq",
  "deepseek",
  "mistral",
] as const;

const keyBodySchema = z.object({
  provider: z.enum(providerIds),
  apiKey: z.string().min(1),
});

const clearKeyBodySchema = z.object({
  provider: z.enum(providerIds),
});

/** Lista providers + qual está ativo / com key (sem ecoar a key). */
llmRoutes.get("/providers", (c) => c.json(getLlmStatus()));

llmRoutes.get("/catalog", (c) => c.json({ providers: listProviders() }));

/** Troca provider em runtime (MVP em memória). */
llmRoutes.post(
  "/provider",
  zValidator(
    "json",
    z.object({
      provider: z.enum(providerIds),
    }),
  ),
  (c) => {
    const { provider } = c.req.valid("json");
    setActiveProvider(provider as LlmProviderId);
    return c.json(getLlmStatus());
  },
);

/**
 * Injecta API key só em RAM (vinda do Keychain do Mac).
 * Nunca grava em .env / disco / logs.
 */
llmRoutes.post("/keys", zValidator("json", keyBodySchema), (c) => {
  const { provider, apiKey } = c.req.valid("json");
  try {
    setRuntimeApiKey(provider as LlmProviderId, apiKey);
    return c.json(getLlmStatus());
  } catch (err) {
    const message = err instanceof Error ? err.message : "key_error";
    return c.json({ error: message }, 400);
  }
});

/** Remove override em RAM (Keychain no Mac é limpo pelo cliente). */
llmRoutes.delete("/keys", zValidator("json", clearKeyBodySchema), (c) => {
  const { provider } = c.req.valid("json");
  try {
    clearRuntimeApiKey(provider as LlmProviderId);
    return c.json(getLlmStatus());
  } catch (err) {
    const message = err instanceof Error ? err.message : "key_error";
    return c.json({ error: message }, 400);
  }
});
