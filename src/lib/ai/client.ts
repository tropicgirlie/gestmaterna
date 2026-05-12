import OpenAI from "openai";

// ─────────────────────────────────────────────────────────────
// OpenAI-compatible client
// Supports any API with the OpenAI spec (OpenAI, Azure, etc.)
// ─────────────────────────────────────────────────────────────

let _client: OpenAI | null = null;

export function getAIClient(): OpenAI {
  if (!_client) {
    _client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
    });
  }
  return _client;
}

export const AI_MODELS = {
  extraction: process.env.OPENAI_EXTRACTION_MODEL || "gpt-4o-mini",
  analysis: process.env.OPENAI_MODEL || "gpt-4o",
} as const;
