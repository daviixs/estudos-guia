import assert from "node:assert/strict";
import { describe, test, beforeEach } from "node:test";
import { loadLlmConfig } from "./config.js";
import {
  clearAllRuntimeApiKeys,
  clearRuntimeApiKey,
  getRuntimeApiKeys,
  resolveKeySource,
  setRuntimeApiKey,
} from "./runtime-keys.js";

beforeEach(() => {
  clearAllRuntimeApiKeys();
});

describe("runtime api keys", () => {
  test("setRuntimeApiKey makes hasKey true even without env", () => {
    setRuntimeApiKey("openrouter", "sk-test-runtime");
    const config = loadLlmConfig();
    assert.equal(config.apiKeys.openrouter, "sk-test-runtime");
    assert.equal(resolveKeySource("openrouter", {}), "runtime");
  });

  test("clearRuntimeApiKey removes override", () => {
    setRuntimeApiKey("openai", "sk-openai");
    clearRuntimeApiKey("openai");
    assert.equal(getRuntimeApiKeys().openai, undefined);
    const config = loadLlmConfig();
    // May still have env key; override must be gone from runtime map.
    assert.equal(getRuntimeApiKeys().openai, undefined);
    if (!process.env.OPENAI_API_KEY) {
      assert.equal(config.apiKeys.openai, undefined);
    }
  });

  test("empty apiKey throws", () => {
    assert.throws(() => setRuntimeApiKey("openrouter", "   "), /empty_api_key/);
  });
});
