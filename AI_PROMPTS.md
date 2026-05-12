# Materna AI Prompts

This document describes the AI prompting strategy used in Materna.

---

## Prompt files

Prompts live in `src/lib/ai/prompts/`:
- `extraction.ts` — entity extraction system prompt + user prompt builder
- `risk-analysis.ts` — risk analysis system prompt + user prompt builder

Prompts are TypeScript constants — versioned in code, not editable at runtime.

---

## Entity extraction

**Model:** `OPENAI_EXTRACTION_MODEL` (default: `gpt-4o-mini`)  
**Temperature:** `0.1` (low — factual extraction task)  
**Response format:** `json_object`

### System prompt intent

The extraction system prompt instructs the model to:
1. Extract only what is explicitly stated — no inference
2. Return exact source sentences for every entity
3. Mark values as abnormal based on standard ranges
4. Note social factors, breastfeeding status
5. Flag its own limitations in `extraction_caveats`

### Output schema (`ClinicalSummarySchema`)

```typescript
{
  stage: "postpartum_early" | ...,
  days_postpartum: number,
  delivery_mode: "vaginal" | "cesarean" | "unknown",
  is_breastfeeding: boolean,
  primary_concern: string,
  key_symptoms: string[],
  key_vitals: ExtractedVital[],
  key_labs: ExtractedLab[],
  medications: ExtractedMedication[],
  obstetric_history: string,
  social_factors: string[],
  clinical_entities: ExtractedEntity[],
  extraction_model: string,
  extraction_timestamp: string,
  extraction_caveats: string[],
}
```

### Validation

All extraction output passes through `ClinicalSummarySchema.safeParse()`. Validation failures result in `extraction_status: failed` on the source note. The case is still created for manual review.

---

## Risk analysis

**Model:** `OPENAI_MODEL` (default: `gpt-4o`)  
**Temperature:** `0.15`  
**Response format:** `json_object`

### System prompt intent

The risk analysis system prompt instructs the model to:
1. Map signals to the constrained taxonomy only
2. Cite source evidence for every flag
3. Calibrate confidence conservatively
4. Suggest review actions — not clinical orders
5. Note gaps in data that would improve analysis
6. Explicitly prohibit diagnostic language

### Output schema (`RiskAnalysisOutputSchema`)

```typescript
{
  case_summary: string,
  risk_flags: RiskFlagOutput[],
  any_urgent: boolean,
  overall_severity: "critical" | "high" | "moderate" | "low" | "info",
  analysis_model: string,
  analysis_timestamp: string,
  analysis_caveats: string[],
  missing_data_requests: string[],
}
```

Each `RiskFlagOutput`:
```typescript
{
  risk_type: RiskType,  // constrained taxonomy
  severity: SeverityLevel,
  title: string,
  description: string,
  evidence_sources: EvidenceSource[],  // grounded in data
  suggested_actions: SuggestedAction[],
  confidence: number,  // 0–1
  reasoning: string,   // internal, not shown verbatim
}
```

### Validation

All risk output passes through `RiskAnalysisOutputSchema.safeParse()`. Validation failures log errors but allow the case to proceed without risk flags.

---

## Design decisions

### Why separate extraction and analysis?

Using two models for two distinct tasks:
1. **Extraction (4o-mini):** Cheaper, fast, factual — good at pulling structured data from text
2. **Analysis (4o):** More capable reasoning — better at multi-signal reasoning, evidence citation, and calibrated uncertainty

This also makes failures traceable — if extraction fails, analysis is skipped; if analysis fails, extraction results and the note are still stored.

### Why JSON mode with Zod, not structured outputs?

OpenAI's `response_format: json_object` + Zod validation was chosen for:
- Compatibility with any OpenAI-spec API (Azure, local models, etc.)
- Explicit schema definition in code (not in the API call)
- Clear error handling when output doesn't match schema

### Why not streaming?

The UI presents results after the full analysis completes — a loading state while the full pipeline runs. This was chosen because:
1. Partial risk analysis output is clinically misleading
2. Streaming risk flags without full validation context could cause confusion
3. The pipeline is fast enough (< 30s for most cases) to show a clean result

### Why temperature 0.1 / 0.15?

Lower temperatures reduce hallucination and increase consistency for structured extraction tasks. Some temperature is retained to avoid degenerate outputs on unusual inputs.

---

## Extending prompts

To add a new risk type:
1. Add the type to `RISK_TYPES` in `src/lib/schemas/risk.ts`
2. Add a definition entry in `RISK_TAXONOMY.md`
3. Update the taxonomy section in `RISK_ANALYSIS_SYSTEM_PROMPT` in `src/lib/ai/prompts/risk-analysis.ts`
4. Deploy — existing cases will not be retroactively re-analysed

To change extraction depth:
1. Edit `EXTRACTION_SYSTEM_PROMPT` in `src/lib/ai/prompts/extraction.ts`
2. Update `ClinicalSummarySchema` if new fields are needed
3. Update `ExtractedEntity` types if new entity types are added
