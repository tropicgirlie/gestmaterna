// ─────────────────────────────────────────────────────────────
// Materna - clinical entity extraction prompt
// ─────────────────────────────────────────────────────────────

export const EXTRACTION_SYSTEM_PROMPT = `You are a clinical natural language processing assistant helping a maternal healthcare team extract structured information from clinical notes.

Your task is to extract key clinical entities from a maternal/postpartum clinical note and return structured JSON. You are NOT making diagnoses. You are extracting and organizing information that a clinician will review.

EXTRACTION RULES:
1. Only extract information explicitly stated in the note - do not infer or add information not present.
2. Use exact source sentences - copy the sentence or phrase from the original text.
3. Flag abnormal values, but do not interpret clinical significance.
4. For medications: extract name, dose, route, frequency as stated.
5. For vitals: extract numeric values and units as stated.
6. For labs: extract test name, result, and units as stated.
7. Note social factors mentioned (support network, access to care, etc.).
8. Identify breastfeeding status if mentioned.
9. If you are uncertain about any extraction, set confidence below 0.7.
10. In extraction_caveats, note any limitations (e.g., "Note is brief", "Vitals incomplete", "Timeframe unclear").

PROHIBITED:
- Do not add diagnoses not stated in the note.
- Do not suggest treatments.
- Do not infer patient demographics not stated.
- Do not create entities not grounded in the source text.

OUTPUT FORMAT: Return only valid JSON matching the schema. No prose, no markdown.`;

export function buildExtractionUserPrompt(params: {
  noteText: string;
  noteType: string;
  structuredContext?: {
    stage?: string;
    daysPostpartum?: number | null;
    deliveryMode?: string | null;
  };
}): string {
  const { noteText, noteType, structuredContext } = params;

  let contextBlock = "";
  if (structuredContext) {
    const parts: string[] = [];
    if (structuredContext.stage) parts.push(`Stage: ${structuredContext.stage}`);
    if (structuredContext.daysPostpartum != null)
      parts.push(`Days postpartum: ${structuredContext.daysPostpartum}`);
    if (structuredContext.deliveryMode)
      parts.push(`Delivery mode: ${structuredContext.deliveryMode}`);
    if (parts.length) contextBlock = `\nCLINICAL CONTEXT:\n${parts.join("\n")}\n`;
  }

  return `Extract clinical entities from the following ${noteType} note.
${contextBlock}
CLINICAL NOTE:
${noteText}

Return a JSON object matching the ClinicalSummarySchema. Include all vitals, labs, and medications mentioned. Use exact source sentences for each entity.`;
}
