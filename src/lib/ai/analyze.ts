import { getAIClient, AI_MODELS } from "./client";
import {
  RISK_ANALYSIS_SYSTEM_PROMPT,
  buildRiskAnalysisUserPrompt,
} from "./prompts/risk-analysis";
import {
  RiskAnalysisOutputSchema,
  type RiskAnalysisOutput,
} from "@/lib/schemas/risk";
import type { ClinicalSummary } from "@/lib/schemas/extraction";
import type { VitalSigns, LabResult, Medication } from "@/types/database";

// ─────────────────────────────────────────────────────────────
// Risk analysis
// Takes extracted clinical summary and structured data.
// Returns validated risk flags with evidence references.
// ─────────────────────────────────────────────────────────────

export interface AnalyzeRiskParams {
  clinicalSummary: ClinicalSummary;
  vitals?: VitalSigns[];
  labs?: LabResult[];
  medications?: Medication[];
  caseContext?: {
    stage?: string;
    daysPostpartum?: number | null;
    deliveryMode?: string | null;
    referenceCode?: string;
  };
}

export interface AnalyzeRiskResult {
  success: true;
  data: RiskAnalysisOutput;
  rawResponse: string;
  model: string;
  tokensUsed?: number;
}

export interface AnalyzeRiskError {
  success: false;
  error: string;
  validationErrors?: string[];
}

function serializeVitals(vitals: VitalSigns[]) {
  return vitals.map((v) => ({
    recorded_at: v.recorded_at,
    systolic_bp: v.systolic_bp,
    diastolic_bp: v.diastolic_bp,
    heart_rate: v.heart_rate,
    temperature_c: v.temperature_c,
    spo2_percent: v.spo2_percent,
    urine_output_ml: v.urine_output_ml,
    notes: v.notes,
  }));
}

function serializeLabs(labs: LabResult[]) {
  return labs.map((l) => ({
    test_name: l.test_name,
    collected_at: l.collected_at,
    result_value: l.result_value,
    units: l.units,
    reference_range: l.reference_range,
    is_abnormal: l.is_abnormal,
    is_critical: l.is_critical,
  }));
}

function serializeMeds(medications: Medication[]) {
  return medications.map((m) => ({
    drug_name: m.drug_name,
    dose: m.dose,
    route: m.route,
    frequency: m.frequency,
    indication: m.indication,
    is_breastfeeding_flag: m.is_breastfeeding_flag,
    breastfeeding_safety_level: m.breastfeeding_safety_level,
    prescribing_context: m.prescribing_context,
  }));
}

export async function analyzeRisk(
  params: AnalyzeRiskParams
): Promise<AnalyzeRiskResult | AnalyzeRiskError> {
  const client = getAIClient();

  const userPrompt = buildRiskAnalysisUserPrompt({
    clinicalSummary: params.clinicalSummary,
    structuredVitals: params.vitals ? serializeVitals(params.vitals) : undefined,
    structuredLabs: params.labs ? serializeLabs(params.labs) : undefined,
    structuredMedications: params.medications
      ? serializeMeds(params.medications)
      : undefined,
    caseContext: params.caseContext,
  });

  let rawText: string;
  let model: string;
  let tokensUsed: number | undefined;

  try {
    const response = await client.chat.completions.create({
      model: AI_MODELS.analysis,
      messages: [
        { role: "system", content: RISK_ANALYSIS_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.15,
      response_format: { type: "json_object" },
      max_tokens: 6000,
    });

    rawText = response.choices[0]?.message?.content ?? "";
    model = response.model;
    tokensUsed = response.usage?.total_tokens;

    if (!rawText) {
      return { success: false, error: "AI returned empty response" };
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "AI analysis request failed";
    return { success: false, error: message };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { success: false, error: "AI returned invalid JSON" };
  }

  if (typeof parsed === "object" && parsed !== null) {
    const obj = parsed as Record<string, unknown>;
    if (!obj.analysis_model) obj.analysis_model = model;
    if (!obj.analysis_timestamp) obj.analysis_timestamp = new Date().toISOString();
    if (!obj.risk_flags) obj.risk_flags = [];
    if (obj.any_urgent === undefined) obj.any_urgent = false;
  }

  const result = RiskAnalysisOutputSchema.safeParse(parsed);

  if (!result.success) {
    const errors = result.error.issues.map(
      (i) => `${i.path.join(".")}: ${i.message}`
    );
    return {
      success: false,
      error: "Risk analysis output failed schema validation",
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
