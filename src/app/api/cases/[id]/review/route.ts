import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { z } from "zod";

const ClinicianReviewSchema = z.object({
  overall_assessment: z.enum(["concur", "partial_concur", "disagree", "insufficient_data"]),
  clinical_notes: z.string().max(2000).optional(),
  disclaimer_acknowledged: z.literal(true),
});

// POST /api/cases/[id]/review
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: caseId } = await params;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = ClinicianReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid review payload", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const serviceClient = createServiceClient();

  const { data: caseRow } = await serviceClient
    .from("cases")
    .select("organization_id")
    .eq("id", caseId)
    .single();

  if (!caseRow) return NextResponse.json({ error: "Case not found" }, { status: 404 });

  const { error } = await serviceClient.from("clinician_reviews").insert({
    case_id: caseId,
    organization_id: caseRow.organization_id,
    reviewed_by: user.id,
    review_type: "ai_output_review",
    overall_assessment: parsed.data.overall_assessment,
    clinical_notes: parsed.data.clinical_notes,
    disclaimer_acknowledged: true,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await serviceClient
    .from("cases")
    .update({ status: "reviewed" })
    .eq("id", caseId);

  await serviceClient.from("audit_events").insert({
    organization_id: caseRow.organization_id,
    user_id: user.id,
    case_id: caseId,
    event_type: "review.submitted",
    payload: { assessment: parsed.data.overall_assessment },
  });

  return NextResponse.json({ ok: true });
}
