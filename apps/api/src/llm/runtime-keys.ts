import type { LlmProviderId } from "./types.js";

const runtimeKeys: Partial<Record<LlmProviderId, string>> = {};

export function getRuntimeApiKeys(): Partial<Record<LlmProviderId, string>> {
  return { ...runtimeKeys };
}

export function setRuntimeApiKey(provider: LlmProviderId, apiKey: string): void {
  if (provider === "mock") {
    throw Object.assign(new Error("mock_has_no_api_key"), { status: 400 });
  }
  const trimmed = apiKey.trim();
  if (!trimmed) {
    throw Object.assign(new Error("empty_api_key"), { status: 400 });
  }
  runtimeKeys[provider] = trimmed;
}

export function clearRuntimeApiKey(provider: LlmProviderId): void {
  delete runtimeKeys[provider];
}

export function clearAllRuntimeApiKeys(): void {
  for (const key of Object.keys(runtimeKeys) as LlmProviderId[]) {
    delete runtimeKeys[key];
  }
}

export type LlmKeySource = "runtime" | "env" | "none";

export function resolveKeySource(
  provider: LlmProviderId,
  envKeys: Partial<Record<LlmProviderId, string>>,
): LlmKeySource {
  if (provider === "mock") return "none";
  if (runtimeKeys[provider]) return "runtime";
  if (envKeys[provider]) return "env";
  return "none";
}
