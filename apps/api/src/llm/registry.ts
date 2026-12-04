import { AnthropicProvider } from "./adapters/anthropic.js";
import { MockLlmProvider } from "./adapters/mock.js";
import { OpenAiCompatibleProvider } from "./adapters/openai-compat-provider.js";
import { PROVIDER_CATALOG } from "./catalog.js";
import {
  loadEnvApiKeysOnly,
  loadLlmConfig,
  type LlmRuntimeConfig,
} from "./config.js";
import { resolveKeySource } from "./runtime-keys.js";
import type { LlmProvider, LlmProviderId, LlmProviderInfo } from "./types.js";

let overrideProvider: LlmProviderId | undefined;

export function listProviders(): LlmProviderInfo[] {
  return Object.values(PROVIDER_CATALOG);
}

export function setActiveProvider(id: LlmProviderId): void {
  if (!PROVIDER_CATALOG[id]) {
    throw new Error(`unknown_provider: ${id}`);
  }
  overrideProvider = id;
}

export function getActiveProviderId(
  config: LlmRuntimeConfig = loadLlmConfig(),
): LlmProviderId {
  return overrideProvider ?? config.provider;
}

function hasKey(config: LlmRuntimeConfig, id: LlmProviderId): boolean {
  if (id === "mock") return true;
  return Boolean(config.apiKeys[id]);
}

/**
 * Resolve o adapter ativo.
 * Default de produto: OpenRouter. Sem key → Mock (dev seguro).
 */
export function resolveLlmProvider(
  config: LlmRuntimeConfig = loadLlmConfig(),
): LlmProvider {
  const requested = getActiveProviderId(config);

  if (requested === "mock" || !hasKey(config, requested)) {
    if (requested !== "mock" && !hasKey(config, requested)) {
      console.warn(
        `[llm] provider=${requested} sem API key → usando mock. Defina ${PROVIDER_CATALOG[requested]?.envKey}.`,
      );
    }
    return new MockLlmProvider();
  }

  if (requested === "anthropic") {
    return new AnthropicProvider(config);
  }

  const info = PROVIDER_CATALOG[requested];
  if (!info?.openaiCompatible) {
    throw new Error(`provider_not_wired: ${requested}`);
  }

  const extraHeaders =
    requested === "openrouter"
      ? {
          ...(config.openRouterReferer
            ? { "HTTP-Referer": config.openRouterReferer }
            : {}),
          ...(config.openRouterTitle
            ? { "X-Title": config.openRouterTitle }
            : { "X-Title": "estudos-guia" }),
        }
      : undefined;

  return new OpenAiCompatibleProvider({
    info,
    config,
    extraHeaders,
  });
}

export function getLlmStatus() {
  const config = loadLlmConfig();
  const envKeys = loadEnvApiKeysOnly();
  const active = getActiveProviderId(config);
  return {
    active,
    fallbackToMock: active !== "mock" && !hasKey(config, active),
    defaultProductProvider: "openrouter" as const,
    model: config.model ?? PROVIDER_CATALOG[active]?.defaultModel ?? null,
    providers: listProviders().map((p) => ({
      ...p,
      configured: hasKey(config, p.id),
      selected: p.id === active,
      keySource: resolveKeySource(p.id, envKeys),
    })),
  };
}
