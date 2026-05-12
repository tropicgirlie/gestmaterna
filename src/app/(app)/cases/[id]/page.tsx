import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FileText, Activity, FlaskConical, Pill } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { TopBar } from "@/components/layout/TopBar";
import { RiskPanel } from "@/components/risk/RiskPanel";
import { FollowUpChecklist } from "@/components/review/FollowUpChecklist";
import { AuditTrail } from "@/components/review/AuditTrail";
import { RiskBadge } from "@/components/risk/RiskBadge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { LoadingState } from "@/components/common/LoadingState";
import {
  cn,
  formatDateTime,
  formatDate,
  STAGE_LABELS,
  PRIORITY_COLORS,
  RISK_TYPE_LABELS,
  sortFlagsBySeverity,
} from "@/lib/utils";
import type {
  Case,
  SourceNote,
  RiskFlag,
  FollowUpTask,
  VitalSigns,
  LabResult,
  Medication,
  AuditEvent,
} from "@/types/database";

export const dynamic = "force-dynamic";

async function CaseDetailContent({ id }: { id: string }) {
  const supabase = await createClient();

  // Fetch all case data in parallel
  const [
    { data: caseData, error: caseError },
    { data: notes },
    { data: flags },
    { data: tasks },
    { data: vitals },
    { data: labs },
    { data: medications },
    { data: auditEvents },
  ] = await Promise.all([
    supabase.from("cases").select("*").eq("id", id).single(),
    supabase.from("source_notes").select("*").eq("case_id", id).order("created_at", { ascending: false }),
    supabase.from("risk_flags").select("*").eq("case_id", id).eq("is_active", true).order("created_at"),
    supabase.from("follow_up_tasks").select("*").eq("case_id", id).order("urgency"),
    supabase.from("vital_signs").select("*").eq("case_id", id).order("recorded_at", { ascending: false }),
    supabase.from("lab_results").select("*").eq("case_id", id).order("collected_at", { ascending: false }),
    supabase.from("medications").select("*").eq("case_id", id),
    supabase.from("audit_events").select("*").eq("case_id", id).order("created_at", { ascending: false }).limit(30),
  ]);

  if (caseError || !caseData) return notFound();

  const c = caseData as Case;
  const flagList = sortFlagsBySeverity((flags as RiskFlag[]) ?? []);
  const taskList = (tasks as FollowUpTask[]) ?? [];
  const noteList = (notes as SourceNote[]) ?? [];
  const vitalList = (vitals as VitalSigns[]) ?? [];
  const labList = (labs as LabResult[]) ?? [];
  const medList = (medications as Medication[]) ?? [];
  const auditList = (auditEvents as AuditEvent[]) ?? [];

  const highPriorityFlags = flagList.filter(
    (f) => f.severity === "critical" || f.severity === "high"
  );
  const latestNote = noteList[0];
  const latestVital = vitalList[0];

  return (
    <>
      <TopBar
        title={c.reference_code}
        subtitle={STAGE_LABELS[c.stage]}
        actions={
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
        }
      />

      <div className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto px-5 py-5">
          {/* Case header */}
          <div className="mb-5 p-4 rounded-sm border border-materna-border bg-card">
            <div className="flex flex-wrap gap-4 items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-sm text-muted-foreground">
                    {c.reference_code}
                  </span>
                  <span
                    className={cn(
                      "text-xs border rounded-sm px-1.5 py-0 font-medium",
                      PRIORITY_COLORS[c.priority]
                    )}
                  >
                    {c.priority}
                  </span>
                  <span className="text-xs text-muted-foreground border border-materna-border rounded-sm px-1.5 py-0">
                    {c.status}
                  </span>
                </div>
                <h1 className="text-base font-semibold">
                  {STAGE_LABELS[c.stage]}
                  {c.days_postpartum != null && (
                    <span className="text-muted-foreground font-normal ml-1.5">
                      · POD {c.days_postpartum}
                    </span>
                  )}
                </h1>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {c.delivery_mode && (
                    <span className="capitalize">{c.delivery_mode} delivery</span>
                  )}
                  {c.gestational_age_weeks && (
                    <span className="ml-2">· {c.gestational_age_weeks}w gestation</span>
                  )}
                  <span className="ml-2">· Created {formatDate(c.created_at)}</span>
                </p>
              </div>

              {/* Quick vital summary */}
              {latestVital && (
                <div className="flex gap-4 text-xs">
                  {latestVital.systolic_bp && latestVital.diastolic_bp && (
                    <div className="text-center">
                      <p
                        className={cn(
                          "font-semibold text-sm",
                          latestVital.systolic_bp >= 160 ? "text-red-600" :
                          latestVital.systolic_bp >= 140 ? "text-orange-600" : "text-foreground"
                        )}
                      >
                        {latestVital.systolic_bp}/{latestVital.diastolic_bp}
                      </p>
                      <p className="text-muted-foreground">mmHg</p>
                    </div>
                  )}
                  {latestVital.heart_rate && (
                    <div className="text-center">
                      <p className={cn(
                        "font-semibold text-sm",
                        latestVital.heart_rate > 100 ? "text-orange-600" : "text-foreground"
                      )}>
                        {latestVital.heart_rate}
                      </p>
                      <p className="text-muted-foreground">bpm</p>
                    </div>
                  )}
                  {latestVital.temperature_c && (
                    <div className="text-center">
                      <p className={cn(
                        "font-semibold text-sm",
                        latestVital.temperature_c >= 38 ? "text-orange-600" : "text-foreground"
                      )}>
                        {latestVital.temperature_c}°C
                      </p>
                      <p className="text-muted-foreground">Temp</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Flag summary row */}
            {flagList.length > 0 && (
              <div className="mt-3 pt-3 border-t border-materna-border flex flex-wrap gap-1.5 items-center">
                <span className="text-xs text-muted-foreground mr-1">
                  {flagList.length} signal{flagList.length !== 1 && "s"}:
                </span>
                {(["critical", "high", "moderate", "low", "info"] as RiskFlag["severity"][]).map((sev) => {
                  const count = flagList.filter((f) => f.severity === sev).length;
                  if (!count) return null;
                  return (
                    <RiskBadge key={sev} severity={sev}>{count}</RiskBadge>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tabs */}
          <Tabs defaultValue={highPriorityFlags.length > 0 ? "flags" : "overview"}>
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="flags">
                Risk flags
                {flagList.length > 0 && (
                  <span className="ml-1.5 text-[10px] bg-materna-surface rounded-sm px-1.5 py-0 font-medium">
                    {flagList.length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="note">Source note</TabsTrigger>
              <TabsTrigger value="followup">Follow-up</TabsTrigger>
              <TabsTrigger value="audit">Audit trail</TabsTrigger>
            </TabsList>

            {/* Overview tab */}
            <TabsContent value="overview">
              <div className="grid gap-4 lg:grid-cols-3">
                {/* Vitals */}
                {vitalList.length > 0 && (
                  <section className="rounded-sm border border-materna-border bg-card p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Activity className="h-4 w-4 text-muted-foreground" />
                      <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Vital signs
                      </h2>
                    </div>
                    <div className="space-y-2">
                      {vitalList.slice(0, 3).map((v) => (
                        <div key={v.id} className="text-xs border-b border-materna-border pb-2 last:border-0 last:pb-0">
                          <p className="text-muted-foreground mb-1">
                            {formatDateTime(v.recorded_at)}
                          </p>
                          <div className="grid grid-cols-3 gap-2">
                            {v.systolic_bp && v.diastolic_bp && (
                              <div>
                                <span className={cn(
                                  "font-medium",
                                  v.systolic_bp >= 160 ? "text-red-600" :
                                  v.systolic_bp >= 140 ? "text-orange-600" : ""
                                )}>
                                  {v.systolic_bp}/{v.diastolic_bp}
                                </span>
                                <p className="text-muted-foreground">BP</p>
                              </div>
                            )}
                            {v.heart_rate && (
                              <div>
                                <span className={cn("font-medium", v.heart_rate > 100 ? "text-orange-600" : "")}>
                                  {v.heart_rate}
                                </span>
                                <p className="text-muted-foreground">HR</p>
                              </div>
                            )}
                            {v.temperature_c && (
                              <div>
                                <span className={cn("font-medium", v.temperature_c >= 38 ? "text-orange-600" : "")}>
                                  {v.temperature_c}°
                                </span>
                                <p className="text-muted-foreground">Temp</p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Labs */}
                {labList.length > 0 && (
                  <section className="rounded-sm border border-materna-border bg-card p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <FlaskConical className="h-4 w-4 text-muted-foreground" />
                      <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Lab results
                      </h2>
                    </div>
                    <div className="space-y-1.5">
                      {labList.slice(0, 8).map((l) => (
                        <div key={l.id} className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground truncate mr-2">
                            {l.test_name}
                          </span>
                          <span
                            className={cn(
                              "font-medium shrink-0",
                              l.is_critical
                                ? "text-red-600"
                                : l.is_abnormal
                                ? "text-orange-600"
                                : ""
                            )}
                          >
                            {l.result_value} {l.units}
                            {l.is_critical && " ⚠"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Medications */}
                {medList.length > 0 && (
                  <section className="rounded-sm border border-materna-border bg-card p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Pill className="h-4 w-4 text-muted-foreground" />
                      <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Medications
                      </h2>
                    </div>
                    <div className="space-y-2">
                      {medList.map((m) => (
                        <div key={m.id} className="text-xs">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium">{m.drug_name}</span>
                            {m.is_breastfeeding_flag && (
                              <span className="text-amber-600 text-[10px] border border-amber-200 rounded-sm px-1">
                                BF
                              </span>
                            )}
                          </div>
                          <p className="text-muted-foreground">
                            {[m.dose, m.route, m.frequency].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>

              {/* High-priority flags preview */}
              {highPriorityFlags.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                    High-priority signals requiring review
                  </p>
                  <div className="space-y-2">
                    {highPriorityFlags.slice(0, 2).map((flag) => (
                      <div
                        key={flag.id}
                        className="flex items-center gap-3 p-3 rounded-sm border border-materna-border bg-card text-sm"
                      >
                        <RiskBadge severity={flag.severity} className="shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium">{flag.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {RISK_TYPE_LABELS[flag.risk_type] ?? flag.risk_type}
                          </p>
                        </div>
                      </div>
                    ))}
                    {highPriorityFlags.length > 2 && (
                      <p className="text-xs text-muted-foreground">
                        +{highPriorityFlags.length - 2} more in Risk flags tab
                      </p>
                    )}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Risk flags tab */}
            <TabsContent value="flags">
              <RiskPanel flags={flagList} />
            </TabsContent>

            {/* Source note tab */}
            <TabsContent value="note">
              {noteList.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No clinical notes submitted.
                </p>
              ) : (
                <div className="space-y-4">
                  {noteList.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-sm border border-materna-border bg-card p-4"
                    >
                      <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground">
                        <FileText className="h-4 w-4" />
                        <span className="capitalize">{note.note_type.replace("_", " ")}</span>
                        <span>·</span>
                        <span>{formatDateTime(note.created_at)}</span>
                        <span>·</span>
                        <span>{note.word_count ?? "?"} words</span>
                        <span
                          className={cn(
                            "ml-auto px-1.5 py-0 rounded-sm text-[10px] font-medium border",
                            note.extraction_status === "complete"
                              ? "text-emerald-700 border-emerald-200 bg-emerald-50"
                              : note.extraction_status === "failed"
                              ? "text-red-700 border-red-200 bg-red-50"
                              : "text-stone-500 border-stone-200 bg-stone-50"
                          )}
                        >
                          {note.extraction_status}
                        </span>
                      </div>
                      <pre className="note-text whitespace-pre-wrap break-words">
                        {note.raw_text}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Follow-up tab */}
            <TabsContent value="followup">
              <FollowUpChecklist tasks={taskList} />
            </TabsContent>

            {/* Audit trail tab */}
            <TabsContent value="audit">
              <div className="max-w-lg">
                <AuditTrail events={auditList} />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}

export default async function CaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <>
          <div className="h-12 border-b border-materna-border bg-materna-paper" />
          <div className="flex items-center justify-center py-16">
            <LoadingState message="Loading case…" />
          </div>
        </>
      }
    >
      <CaseDetailContent id={id} />
    </Suspense>
  );
}
