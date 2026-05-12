import { z } from "zod";

// ─────────────────────────────────────────────────────────────
// Risk taxonomy schemas — constrained output from AI risk analysis
// ─────────────────────────────────────────────────────────────

export const RISK_TYPES = [
  "hypertension-risk",
  "possible-preeclampsia-signal",
  "infection-signal",
  "hemorrhage-concern",
  "medication-caution",
  "breastfeeding-medication-check",
  "followup-gap",
  "urgent-review-recommended",
] as const;

export const SEVERITY_LEVELS = ["critical", "high", "moderate", "low", "info"] as const;

export type RiskType = (typeof RISK_TYPES)[number];
export type SeverityLevel = (typeof SEVERITY_LEVELS)[number];

export const EvidenceSourceSchema = z.object({
  type: z.enum(["vital", "lab", "medication", "note_excerpt", "history"]),
  label: z.string().min(1).max(100),
  text: z.string().min(1).max(500),
});

export const SuggestedActionSchema = z.object({
  action: z.string().min(1).max(400),
  urgency: z.enum(["urgent", "elevated", "routine"]),
});

export const RiskFlagOutputSchema = z.object({
  risk_type: z.enum(RISK_TYPES),
  severity: z.enum(SEVERITY_LEVELS),
  title: z.string().min(1).max(200),
  // Plain clinical language — no dramatic or alarmist phrasing
  description: z.string().min(10).max(800),
  evidence_sources: z.array(EvidenceSourceSchema).min(1).max(8),
  suggested_actions: z.array(SuggestedActionSchema).min(1).max(6),
  // Confidence must be conservative — AI should not overstate certainty
  confidence: z.number().min(0).max(1),
  // Brief internal reasoning — not shown to user verbatim
  reasoning: z.string().max(500),
});

export const RiskAnalysisOutputSchema = z.object({
  case_summary: z.string().max(600),
  risk_flags: z.array(RiskFlagOutputSchema).max(12),
  // True if AI believes urgent escalation should be considered
  any_urgent: z.boolean(),
  // Max severity found across all flags
  overall_severity: z.enum(SEVERITY_LEVELS).optional(),
  analysis_model: z.string(),
  analysis_timestamp: z.string(),
  // Model notes its own limitations or gaps
  analysis_caveats: z.array(z.string()).max(5).default([]),
  // Missing data that would improve analysis
  missing_data_requests: z.array(z.string()).max(5).default([]),
});

export type EvidenceSourceOutput = z.infer<typeof EvidenceSourceSchema>;
export type SuggestedActionOutput = z.infer<typeof SuggestedActionSchema>;
export type RiskFlagOutput = z.infer<typeof RiskFlagOutputSchema>;
export type RiskAnalysisOutput = z.infer<typeof RiskAnalysisOutputSchema>;
