import { z } from "zod";

// ─────────────────────────────────────────────────────────────
// AI extraction output schemas
// All AI output is validated through these schemas before use.
// ─────────────────────────────────────────────────────────────

export const ExtractedEntitySchema = z.object({
  entity_type: z.enum([
    "symptom",
    "vital_sign",
    "lab_value",
    "medication",
    "diagnosis",
    "procedure",
    "obstetric_history",
    "social_factor",
    "allergy",
    "other",
  ]),
  entity_text: z.string().min(1).max(500),
  normalized_value: z.string().optional(),
  source_sentence: z.string().min(1).max(1000),
  source_offset: z.number().int().nonnegative().optional(),
  confidence: z.number().min(0).max(1),
});

export const ExtractedVitalSchema = z.object({
  type: z.enum([
    "systolic_bp",
    "diastolic_bp",
    "heart_rate",
    "temperature",
    "spo2",
    "respiratory_rate",
    "weight",
    "urine_output",
  ]),
  value: z.string(),
  numeric_value: z.number().optional(),
  units: z.string().optional(),
  abnormal: z.boolean().optional(),
  source_text: z.string(),
});

export const ExtractedLabSchema = z.object({
  test_name: z.string().min(1).max(200),
  result_value: z.string(),
  numeric_value: z.number().optional(),
  units: z.string().optional(),
  is_abnormal: z.boolean().optional(),
  is_critical: z.boolean().optional(),
  source_text: z.string(),
});

export const ExtractedMedicationSchema = z.object({
  drug_name: z.string().min(1).max(200),
  generic_name: z.string().optional(),
  dose: z.string().optional(),
  route: z.string().optional(),
  frequency: z.string().optional(),
  indication: z.string().optional(),
  source_text: z.string(),
});

export const ClinicalSummarySchema = z.object({
  stage: z.enum([
    "antepartum",
    "intrapartum",
    "postpartum_early",
    "postpartum_late",
    "other",
  ]).optional(),
  days_postpartum: z.number().int().nonnegative().optional(),
  gestational_age_weeks: z.number().optional(),
  delivery_mode: z.enum(["vaginal", "cesarean", "unknown"]).optional(),
  is_breastfeeding: z.boolean().optional(),
  primary_concern: z.string().max(300).optional(),
  key_symptoms: z.array(z.string()).max(10),
  key_vitals: z.array(ExtractedVitalSchema),
  key_labs: z.array(ExtractedLabSchema),
  medications: z.array(ExtractedMedicationSchema),
  obstetric_history: z.string().max(500).optional(),
  social_factors: z.array(z.string()).max(5),
  clinical_entities: z.array(ExtractedEntitySchema),
  extraction_model: z.string(),
  extraction_timestamp: z.string(),
  // Model notes its own limitations
  extraction_caveats: z.array(z.string()).max(5).default([]),
});

export type ExtractedEntity = z.infer<typeof ExtractedEntitySchema>;
export type ExtractedVital = z.infer<typeof ExtractedVitalSchema>;
export type ExtractedLab = z.infer<typeof ExtractedLabSchema>;
export type ExtractedMedication = z.infer<typeof ExtractedMedicationSchema>;
export type ClinicalSummary = z.infer<typeof ClinicalSummarySchema>;
