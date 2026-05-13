import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { extractEntities } from "@/lib/ai/extract";
import { analyzeRisk } from "@/lib/ai/analyze";
import { generateReferenceCode } from "@/lib/utils";
import type { ClinicalSummary } from "@/lib/schemas/extraction";

// ─────────────────────────────────────────────────────────────
// POST /api/ai/extract
//
// Accepts a clinical note + structured inputs, runs:
// 1. Entity extraction  2. Risk analysis
// Creates case, source_note, extracted_entities, risk_flags rows.
// Returns { caseId }
// ─────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  // Get org membership
  const { data: membership } = await supabase
    .from("memberships")
    .select("organization_id, role")
    .eq("user_id", user.id)
    .single();

  if (!membership) {
    return NextResponse.json({ error: "No organisation membership found" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  if (!body || !body.noteText?.trim()) {
    return NextResponse.json({ error: "noteText is required" }, { status: 400 });
  }

  const {
    noteText,
    noteType = "progress",
    stage = "postpartum_early",
    daysPostpartum = null,
    deliveryMode = null,
    structuredInputs = {},
    isBreastfeeding = false,
  } = body;

  const orgId = membership.organization_id;

  // Use service client for AI writes (bypasses RLS)
  const serviceClient = createServiceClient();

  try {
    // ── 1. Create case ──────────────────────────────────────
    const referenceCode = generateReferenceCode();

    const { data: caseRow, error: caseErr } = await serviceClient
      .from("cases")
      .insert({
        organization_id: orgId,
        created_by: user.id,
        reference_code: referenceCode,
        stage,
        days_postpartum: daysPostpartum,
        delivery_mode: deliveryMode,
        status: "open",
        priority: "routine",
      })
      .select("id")
      .single();

    if (caseErr || !caseRow) {
      throw new Error("Failed to create case: " + caseErr?.message);
    }
    const caseId = caseRow.id;

    // ── 2. Create source note ────────────────────────────────
    const { data: noteRow, error: noteErr } = await serviceClient
      .from("source_notes")
      .insert({
        case_id: caseId,
        organization_id: orgId,
        submitted_by: user.id,
        note_type: noteType,
        raw_text: noteText,
        extraction_status: "processing",
      })
      .select("id")
      .single();

    if (noteErr || !noteRow) {
      throw new Error("Failed to create note: " + noteErr?.message);
    }
    const noteId = noteRow.id;

    // Audit: note submitted
    await serviceClient.from("audit_events").insert({
      organization_id: orgId,
      user_id: user.id,
      case_id: caseId,
      event_type: "note.submitted",
      actor_role: membership.role,
      resource_type: "source_note",
      resource_id: noteId,
      payload: { note_type: noteType, word_count: noteText.split(/\s+/).filter(Boolean).length },
    });

    // ── 3. Extract entities ──────────────────────────────────
    const extractResult = await extractEntities({
      noteText,
      noteType,
      structuredContext: { stage, daysPostpartum, deliveryMode },
    });

    if (!extractResult.success) {
      // Mark note as failed but don't crash - return caseId for manual review
      await serviceClient
        .from("source_notes")
        .update({ extraction_status: "failed", extraction_error: extractResult.error })
        .eq("id", noteId);

      await serviceClient.from("audit_events").insert({
        organization_id: orgId,
        user_id: user.id,
        case_id: caseId,
        event_type: "ai.extraction_failed",
        payload: { error: extractResult.error },
      });

      return NextResponse.json(
        { caseId, warning: "Extraction failed - case created for manual review", error: extractResult.error },
        { status: 207 }
      );
    }

    const summary: ClinicalSummary = extractResult.data;

    // Mark note as extracted
    await serviceClient
      .from("source_notes")
      .update({ extraction_status: "complete", extracted_at: new Date().toISOString() })
      .eq("id", noteId);

    // Insert extracted entities
    if (summary.clinical_entities.length > 0) {
      await serviceClient.from("extracted_entities").insert(
        summary.clinical_entities.map((e) => ({
          case_id: caseId,
          source_note_id: noteId,
          organization_id: orgId,
          entity_type: e.entity_type,
          entity_text: e.entity_text,
          normalized_value: e.normalized_value,
          source_sentence: e.source_sentence,
          confidence: e.confidence,
          ai_model: extractResult.model,
        }))
      );
    }

    // Insert structured vitals if provided
    const sv = structuredInputs;
    if (sv.systolicBp || sv.heartRate || sv.tempC) {
      await serviceClient.from("vital_signs").insert({
        case_id: caseId,
        organization_id: orgId,
        recorded_at: new Date().toISOString(),
        systolic_bp: sv.systolicBp ? parseInt(sv.systolicBp) : null,
        diastolic_bp: sv.diastolicBp ? parseInt(sv.diastolicBp) : null,
        heart_rate: sv.heartRate ? parseInt(sv.heartRate) : null,
        temperature_c: sv.tempC ? parseFloat(sv.tempC) : null,
        spo2_percent: sv.spo2 ? parseInt(sv.spo2) : null,
        urine_output_ml: sv.urineOutput ? parseInt(sv.urineOutput) : null,
        notes: "Entered at case submission",
      });
    }

    // Insert structured labs
    const labInserts = [];
    if (sv.wbc) labInserts.push({ test_name: "WBC", result_value: sv.wbc, units: "×10⁹/L", result_numeric: parseFloat(sv.wbc), is_abnormal: parseFloat(sv.wbc) > 11 || parseFloat(sv.wbc) < 4, is_critical: parseFloat(sv.wbc) > 20 });
    if (sv.hgb) labInserts.push({ test_name: "Haemoglobin", result_value: sv.hgb, units: "g/dL", result_numeric: parseFloat(sv.hgb), is_abnormal: parseFloat(sv.hgb) < 12, is_critical: parseFloat(sv.hgb) < 7 });
    if (sv.platelets) labInserts.push({ test_name: "Platelets", result_value: sv.platelets, units: "×10⁹/L", result_numeric: parseFloat(sv.platelets), is_abnormal: parseFloat(sv.platelets) < 150, is_critical: parseFloat(sv.platelets) < 100 });
    if (sv.crp) labInserts.push({ test_name: "CRP", result_value: sv.crp, units: "mg/L", result_numeric: parseFloat(sv.crp), is_abnormal: parseFloat(sv.crp) > 10, is_critical: false });
    if (sv.urineProtein) labInserts.push({ test_name: "Urine Protein (dipstick)", result_value: sv.urineProtein, is_abnormal: sv.urineProtein !== "negative" && sv.urineProtein !== "trace", is_critical: false });

    if (labInserts.length > 0) {
      await serviceClient.from("lab_results").insert(
        labInserts.map((l) => ({ ...l, case_id: caseId, organization_id: orgId, collected_at: new Date().toISOString() }))
      );
    }

    // Insert extracted medications
    if (summary.medications.length > 0) {
      await serviceClient.from("medications").insert(
        summary.medications.map((m) => ({
          case_id: caseId,
          organization_id: orgId,
          drug_name: m.drug_name,
          generic_name: m.generic_name,
          dose: m.dose,
          route: m.route,
          frequency: m.frequency,
          indication: m.indication,
          is_breastfeeding_flag: isBreastfeeding,
        }))
      );
    }

    // ── 4. Fetch structured data for risk analysis ───────────
    const [{ data: vitals }, { data: labs }, { data: meds }] = await Promise.all([
      serviceClient.from("vital_signs").select("*").eq("case_id", caseId),
      serviceClient.from("lab_results").select("*").eq("case_id", caseId),
      serviceClient.from("medications").select("*").eq("case_id", caseId),
    ]);

    // ── 5. Risk analysis ─────────────────────────────────────
    const riskResult = await analyzeRisk({
      clinicalSummary: summary,
      vitals: vitals ?? [],
      labs: labs ?? [],
      medications: meds ?? [],
      caseContext: { stage, daysPostpartum, deliveryMode, referenceCode },
    });

    if (riskResult.success) {
      const analysis = riskResult.data;

      // Determine overall priority
      const maxSeverity = analysis.overall_severity;
      const priority =
        maxSeverity === "critical" ? "critical" :
        maxSeverity === "high" || analysis.any_urgent ? "urgent" :
        maxSeverity === "moderate" ? "elevated" : "routine";

      // Insert risk flags
      if (analysis.risk_flags.length > 0) {
        await serviceClient.from("risk_flags").insert(
          analysis.risk_flags.map((flag) => ({
            case_id: caseId,
            source_note_id: noteId,
            organization_id: orgId,
            risk_type: flag.risk_type,
            severity: flag.severity,
            title: flag.title,
            description: flag.description,
            evidence_sources: flag.evidence_sources,
            suggested_actions: flag.suggested_actions,
            confidence: flag.confidence,
            ai_model: riskResult.model,
            ai_reasoning: flag.reasoning,
            review_status: "unreviewed",
          }))
        );

        // Update case flag counts
        const flagsBySeverity = analysis.risk_flags.reduce(
          (acc, f) => { acc[f.severity] = (acc[f.severity] || 0) + 1; return acc; },
          {} as Record<string, number>
        );

        await serviceClient
          .from("cases")
          .update({
            priority,
            flag_count_critical: flagsBySeverity["critical"] ?? 0,
            flag_count_high: flagsBySeverity["high"] ?? 0,
            flag_count_moderate: flagsBySeverity["moderate"] ?? 0,
          })
          .eq("id", caseId);
      }

      await serviceClient.from("audit_events").insert({
        organization_id: orgId,
        user_id: user.id,
        case_id: caseId,
        event_type: "ai.analysis_complete",
        payload: {
          flag_count: analysis.risk_flags.length,
          any_urgent: analysis.any_urgent,
          model: riskResult.model,
        },
      });
    }

    // Final audit
    await serviceClient.from("audit_events").insert({
      organization_id: orgId,
      user_id: user.id,
      case_id: caseId,
      event_type: "case.created",
      actor_role: membership.role,
      resource_type: "case",
      resource_id: caseId,
      payload: { reference_code: referenceCode, stage },
    });

    return NextResponse.json({ caseId, referenceCode });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Internal server error";
    console.error("[/api/ai/extract]", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
