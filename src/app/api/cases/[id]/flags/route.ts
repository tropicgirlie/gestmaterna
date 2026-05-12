import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { z } from "zod";

const ReviewSchema = z.object({
  status: z.enum(["confirmed", "dismissed", "needs_more_info"]),
  note: z.string().max(500).optional(),
});

// PATCH /api/cases/[id]/flags?flagId=xxx
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: caseId } = await params;
  const flagId = req.nextUrl.searchParams.get("flagId");

  if (!flagId) {
    return NextResponse.json({ error: "flagId required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = ReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review status" }, { status: 400 });
  }

  const { status, note } = parsed.data;

  const serviceClient = createServiceClient();

  const { data: flag, error: fetchErr } = await serviceClient
    .from("risk_flags")
    .select("id, case_id, organization_id, severity, risk_type")
    .eq("id", flagId)
    .eq("case_id", caseId)
    .single();

  if (fetchErr || !flag) {
    return NextResponse.json({ error: "Flag not found" }, { status: 404 });
  }

  const { error: updateErr } = await serviceClient
    .from("risk_flags")
    .update({
      review_status: status,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      review_note: note ?? null,
    })
    .eq("id", flagId);

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 500 });
  }

  // Audit
  await serviceClient.from("audit_events").insert({
    organization_id: flag.organization_id,
    user_id: user.id,
    case_id: caseId,
    event_type: `flag.${status}`,
    resource_type: "risk_flag",
    resource_id: flagId,
    payload: {
      severity: flag.severity,
      risk_type: flag.risk_type,
      note: note ?? null,
    },
  });

  return NextResponse.json({ ok: true });
}
