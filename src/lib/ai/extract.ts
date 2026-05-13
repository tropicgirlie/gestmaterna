import { getAIClient, AI_MODELS } from "./client";
import {
  EXTRACTION_SYSTEM_PROMPT,
  buildExtractionUserPrompt,
} from "./prompts/extraction";
import { ClinicalSummarySchema, type ClinicalSummary } from "@/lib/schemas/extraction";

// ─────────────────────────────────────────────────────────────
// Clinical entity extraction
// Takes a raw clinical note and returns structured entities.
// All output is validated through Zod before being returned.
// ─────────────────────────────────────────────────────────────

export interface ExtractEntitiesParams {
  noteText: string;
  noteType: string;
  structuredContext?: {
    stage?: string;
    daysPostpartum?: number | null;
    deliveryMode?: string | null;
  };
}

export interface ExtractEntitiesResult {
  success: true;
  data: ClinicalSummary;
  rawResponse: string;
  model: string;
  tokensUsed?: number;
}

export interface ExtractEntitiesError {
  success: false;
  error: string;
  validationErrors?: string[];
}

export async function extractEntities(
  params: ExtractEntitiesParams
): Promise<ExtractEntitiesResult | ExtractEntitiesError> {
  const client = getAIClient();

  const userPrompt = buildExtractionUserPrompt(params);

  let rawText: string;
  let model: string;
  let tokensUsed: number | undefined;

  try {
    const response = await client.chat.completions.create({
      model: AI_MODELS.extraction,
      messages: [
        { role: "system", content: EXTRACTION_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.1, // Low temperature for factual extraction
      response_format: { type: "json_object" },
      max_tokens: 4000,
    });

    rawText = response.choices[0]?.message?.content ?? "";
    model = response.model;
    tokensUsed = response.usage?.total_tokens;

    if (!rawText) {
      return { success: false, error: "AI returned empty response" };
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "AI request failed";
    return { success: false, error: message };
  }

  // Parse and validate - never trust raw LLM output
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { success: false, error: "AI returned invalid JSON" };
  }

  // Inject required fields the model doesn't provide
  if (typeof parsed === "object" && parsed !== null) {
    const obj = parsed as Record<string, unknown>;
    if (!obj.extraction_model) obj.extraction_model = model;
    if (!obj.extraction_timestamp) obj.extraction_timestamp = new Date().toISOString();
    if (!obj.key_symptoms) obj.key_symptoms = [];
    if (!obj.key_vitals) obj.key_vitals = [];
    if (!obj.key_labs) obj.key_labs = [];
    if (!obj.medications) obj.medications = [];
    if (!obj.social_factors) obj.social_factors = [];
    if (!obj.clinical_entities) obj.clinical_entities = [];
  }

  const result = ClinicalSummarySchema.safeParse(parsed);

  if (!result.success) {
    const errors = result.error.issues.map(
      (i) => `${i.path.join(".")}: ${i.message}`
    );
    return {
      success: false,
      error: "AI output failed schema validation",
      validationErrors: errors,
    };
  }

  return {
    success: true,
    data: result.data,
    rawResponse: rawText,
    model,
    tokensUsed,
  };
}
