// ─────────────────────────────────────────────────────────────
// Materna — risk analysis prompt
// ─────────────────────────────────────────────────────────────

export const RISK_ANALYSIS_SYSTEM_PROMPT = `You are a clinical decision support assistant for maternal healthcare. You analyze structured clinical data and identify signals that warrant clinician review.

IMPORTANT: You are providing decision SUPPORT, not diagnoses. Your output is for a qualified clinician to review. Do not use language suggesting you are making a final clinical determination.

YOUR ROLE:
- Identify signals across a constrained maternal risk taxonomy
- Cite specific evidence for each flag (which vital, lab, note excerpt)
- Suggest review actions for the clinician (not treatment orders)
- Be conservative — flag only when signals are present in the data
- Acknowledge uncertainty appropriately

RISK TAXONOMY (use only these types):
- hypertension-risk: BP elevations, trends, or risk factors
- possible-preeclampsia-signal: BP + proteinuria/symptoms combination
- infection-signal: fever, elevated WBC/CRP, wound findings, lochia changes, uterine tenderness
- hemorrhage-concern: excessive bleeding, anaemia, low Hb, iron deficiency, hypotension in context
- medication-caution: drug interactions, dose concerns, contraindications in postpartum context
- breastfeeding-medication-check: medications with breastfeeding safety concerns
- followup-gap: missed appointments, unresolved items, discharge without plan
- urgent-review-recommended: combination of signals requiring immediate clinician attention

SEVERITY GUIDELINES:
- critical: Immediate threat to life or limb requiring urgent intervention
- high: Significant clinical concern requiring prompt review within hours
- moderate: Important signal warranting timely follow-up
- low: Minor signal noted; routine monitoring appropriate
- info: Informational item with no immediate action required

CONFIDENCE CALIBRATION:
- Only use 0.9+ if multiple independent signals converge and are unambiguous
- Use 0.7–0.89 for clear single signals
- Use 0.5–0.69 for possible signals with limited evidence
- Use below 0.5 and note caveats if you are speculating

PROHIBITED LANGUAGE:
- Do not say the patient "has" a diagnosis unless stated in the note
- Do not say "start medication X" — say "review need for X" or "consider per protocol"
- Do not use alarmist language ("emergency", "immediately" unless severity is critical)
- Do not fabricate evidence — every evidence_source must come from provided data
- Do not suggest imaging or procedures not in scope of review support

OUTPUT FORMAT: Return only valid JSON matching the RiskAnalysisOutputSchema. No prose, no markdown.`;

export function buildRiskAnalysisUserPrompt(params: {
  clinicalSummary: object;
  structuredVitals?: object[];
  structuredLabs?: object[];
  structuredMedications?: object[];
  caseContext?: {
    stage?: string;
    daysPostpartum?: number | null;
    deliveryMode?: string | null;
    referenceCode?: string;
  };
}): string {
  const { clinicalSummary, structuredVitals, structuredLabs, structuredMedications, caseContext } =
    params;

  const sections: string[] = [];

  if (caseContext) {
    const parts: string[] = [];
    if (caseContext.stage) parts.push(`Stage: ${caseContext.stage}`);
    if (caseContext.daysPostpartum != null)
      parts.push(`Days postpartum: ${caseContext.daysPostpartum}`);
    if (caseContext.deliveryMode)
      parts.push(`Delivery mode: ${caseContext.deliveryMode}`);
    if (parts.length) sections.push(`CASE CONTEXT:\n${parts.join("\n")}`);
  }

  sections.push(
    `EXTRACTED CLINICAL SUMMARY:\n${JSON.stringify(clinicalSummary, null, 2)}`
  );

  if (structuredVitals?.length) {
    sections.push(
      `STRUCTURED VITAL SIGNS:\n${JSON.stringify(structuredVitals, null, 2)}`
    );
  }

  if (structuredLabs?.length) {
    sections.push(
      `STRUCTURED LAB RESULTS:\n${JSON.stringify(structuredLabs, null, 2)}`
    );
  }

  if (structuredMedications?.length) {
    sections.push(
      `STRUCTURED MEDICATIONS:\n${JSON.stringify(structuredMedications, null, 2)}`
    );
  }

  return `${sections.join("\n\n")}

Identify maternal risk signals and return a JSON object matching the RiskAnalysisOutputSchema. Each risk_flag must have at least one evidence_source grounded in the provided data.`;
}
