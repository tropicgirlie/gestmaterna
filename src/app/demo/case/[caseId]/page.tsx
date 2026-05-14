"use client";

import { useState, use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  FileText,
  Activity,
  Pill,
  ListChecks,
  CheckCircle,
  XCircle,
  HelpCircle,
} from "lucide-react";
import { DEMO_DATA_BY_CASE } from "@/lib/demo-data";
import { cn, STAGE_LABELS } from "@/lib/utils";
import type { RiskFlag } from "@/types/database";

const PRIORITY_BADGE: Record<string, string> = {
  critical: "border-red-200 bg-red-50 text-red-700",
  urgent: "border-orange-200 bg-orange-50 text-orange-700",
  elevated: "border-amber-200 bg-amber-50 text-amber-700",
  routine: "border-stone-200 bg-stone-50 text-stone-500",
};

const SEV_BADGE: Record<string, string> = {
  critical: "border-red-200 bg-red-50 text-red-700",
  high: "border-orange-200 bg-orange-50 text-orange-700",
  moderate: "border-amber-200 bg-amber-50 text-amber-700",
  low: "border-stone-200 bg-stone-50 text-stone-500",
};

const SEV_DOT: Record<string, string> = {
  critical: "bg-red-500",
  high: "bg-orange-500",
  moderate: "bg-amber-500",
  low: "bg-stone-400",
};

const URGENCY_COLOR: Record<string, string> = {
  urgent: "text-red-600",
  elevated: "text-orange-600",
  routine: "text-[#6B6560]",
};

function relative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.round(diff / 3600000);
  if (h < 1) return "< 1h ago";
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

type Tab = "flags" | "note" | "data" | "followup";

export default function DemoCaseDetailPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = use(params);
  const data = DEMO_DATA_BY_CASE[caseId];
  if (!data) notFound();

  const { caseData: c, note, flags, vitals, labs, medications, tasks } = data;
  const [activeTab, setActiveTab] = useState<Tab>("flags");

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "flags", label: "Risk flags", count: flags.length },
    { id: "note", label: "Source note" },
    { id: "data", label: "Structured data" },
    { id: "followup", label: "Follow-up", count: tasks.length || undefined },
  ];

  return (
    <div className="flex flex-col flex-1 bg-[#F5F1EB] min-h-0">
      {/* Top bar */}
      <div className="border-b border-[#C9D3DD] bg-[#F5F1EB] sticky top-0 z-10">
        <div className="px-6 h-12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/demo"
              className="flex items-center gap-1.5 text-xs text-[#6B6560] hover:text-[#1E1E1E] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Dashboard
            </Link>
            <span className="text-[#C9D3DD]">/</span>
            <span className="font-mono text-xs text-[#1E1E1E]">{c.reference_code}</span>
          </div>
          <span className="text-xs text-[#B05C6B] font-medium border border-[#B05C6B]/30 rounded-[3px] px-2 py-0.5 bg-[rgba(176,92,107,0.06)]">
            Demo mode
          </span>
        </div>
      </div>

      {/* Case header */}
      <div className="border-b border-[#C9D3DD] bg-white/50 px-6 py-5">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="font-mono text-xs text-[#6B6560]">{c.reference_code}</span>
                <span className={cn(
                  "text-xs font-medium border rounded-[3px] px-2 py-0",
                  PRIORITY_BADGE[c.priority]
                )}>
                  {c.priority}
                </span>
                <span className="text-xs text-[#6B6560] border border-[#C9D3DD] rounded-[3px] px-2 py-0 bg-white/60">
                  {c.status}
                </span>
              </div>
              <h1 className="font-serif text-2xl text-[#1E1E1E] leading-tight">
                {STAGE_LABELS[c.stage]}
                {c.days_postpartum != null && (
                  <span className="text-[#6B6560] font-sans font-normal text-lg"> - POD{c.days_postpartum}</span>
                )}
              </h1>
              {c.delivery_mode && (
                <p className="text-sm text-[#6B6560] mt-0.5 capitalize">
                  {c.delivery_mode.replace("_", " ")} delivery
                  {c.gestational_age_weeks && ` · GA ${c.gestational_age_weeks} weeks`}
                </p>
              )}
            </div>

            {/* Vital snapshot */}
            {vitals.length > 0 && (
              <div className="flex gap-4 p-3 border border-[#C9D3DD] rounded-[3px] bg-white/60 shrink-0">
                {vitals[vitals.length - 1].systolic_bp && (
                  <div className="text-center">
                    <p className={cn(
                      "text-base font-semibold tabular-nums leading-none",
                      vitals[vitals.length - 1].systolic_bp! >= 150 ? "text-orange-600" : "text-[#1E1E1E]"
                    )}>
                      {vitals[vitals.length - 1].systolic_bp}/{vitals[vitals.length - 1].diastolic_bp}
                    </p>
                    <p className="text-[10px] text-[#6B6560] mt-0.5">BP mmHg</p>
                  </div>
                )}
                {vitals[vitals.length - 1].heart_rate && (
                  <div className="text-center">
                    <p className={cn(
                      "text-base font-semibold tabular-nums leading-none",
                      vitals[vitals.length - 1].heart_rate! >= 100 ? "text-orange-600" : "text-[#1E1E1E]"
                    )}>
                      {vitals[vitals.length - 1].heart_rate}
                    </p>
                    <p className="text-[10px] text-[#6B6560] mt-0.5">HR bpm</p>
                  </div>
                )}
                {vitals[vitals.length - 1].temperature_c && (
                  <div className="text-center">
                    <p className={cn(
                      "text-base font-semibold tabular-nums leading-none",
                      vitals[vitals.length - 1].temperature_c! >= 38.0 ? "text-orange-600" : "text-[#1E1E1E]"
                    )}>
                      {vitals[vitals.length - 1].temperature_c!.toFixed(1)}°
                    </p>
                    <p className="text-[10px] text-[#6B6560] mt-0.5">Temp °C</p>
                  </div>
                )}
                {vitals[vitals.length - 1].spo2_percent && (
                  <div className="text-center">
                    <p className="text-base font-semibold tabular-nums text-[#1E1E1E] leading-none">
                      {vitals[vitals.length - 1].spo2_percent}%
                    </p>
                    <p className="text-[10px] text-[#6B6560] mt-0.5">SpO₂</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Flag summary chips */}
          <div className="flex items-center gap-2 mt-4 flex-wrap">
            <span className="text-xs text-[#6B6560]">{flags.length} risk flags:</span>
            {flags.map((flag) => (
              <span
                key={flag.id}
                className={cn(
                  "inline-flex items-center gap-1 text-[10px] font-medium border rounded-[2px] px-1.5 py-0.5",
                  SEV_BADGE[flag.severity]
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", SEV_DOT[flag.severity])} />
                {flag.severity}
              </span>
            ))}
            <span className="text-[10px] text-[#6B6560] ml-1">
              · Extracted {relative(note.extracted_at ?? note.created_at)}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-[#C9D3DD] bg-[#F5F1EB] sticky top-12 z-10">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex gap-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "px-4 py-2.5 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5",
                  activeTab === tab.id
                    ? "border-[#B05C6B] text-[#B05C6B]"
                    : "border-transparent text-[#6B6560] hover:text-[#1E1E1E]"
                )}
              >
                {tab.label}
                {tab.count != null && (
                  <span className={cn(
                    "text-[10px] font-semibold rounded-full px-1.5 py-0 min-w-[18px] text-center",
                    activeTab === tab.id ? "bg-[rgba(176,92,107,0.1)] text-[#B05C6B]" : "bg-[#D8D2C8] text-[#6B6560]"
                  )}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto px-6 py-6">

          {activeTab === "flags" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-semibold text-[#1E1E1E]">
                  Risk flags ({flags.length})
                </p>
                <p className="text-xs text-[#6B6560]">All awaiting clinician review</p>
              </div>

              <div className="p-3 border border-[#C9D3DD] bg-white/50 rounded-[3px] flex items-start gap-2 text-xs text-[#6B6560]">
                <HelpCircle className="h-3.5 w-3.5 text-[#B05C6B] mt-0.5 shrink-0" />
                <span>
                  In the clinical portal, you can confirm, dismiss, or escalate each flag. Actions are tracked in the audit trail.
                  This is demo mode - buttons are shown but inactive.
                </span>
              </div>

              {flags.map((flag) => (
                <FlagCard key={flag.id} flag={flag} />
              ))}
            </div>
          )}

          {activeTab === "note" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <FileText className="h-4 w-4 text-[#B05C6B]" />
                <p className="text-sm font-semibold text-[#1E1E1E]">Source note</p>
              </div>
              <div className="p-4 border border-[#C9D3DD] bg-white/70 rounded-[3px]">
                <div className="flex items-center gap-3 mb-4 pb-3 border-b border-[#C9D3DD]">
                  <div>
                    <p className="text-xs font-medium text-[#1E1E1E]">
                      {note.note_type.replace("_", " ").toUpperCase()}
                    </p>
                    <p className="text-[10px] text-[#6B6560]">
                      {note.word_count} words · Extracted {relative(note.extracted_at ?? note.created_at)} · {note.extraction_status}
                    </p>
                  </div>
                </div>
                <p className="text-[0.8125rem] leading-[1.8] text-[#1E1E1E] whitespace-pre-wrap font-sans">
                  {note.raw_text}
                </p>
              </div>
            </div>
          )}

          {activeTab === "data" && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-1">
                <Activity className="h-4 w-4 text-[#B05C6B]" />
                <p className="text-sm font-semibold text-[#1E1E1E]">Structured data</p>
              </div>

              {/* Vitals */}
              {vitals.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#6B6560] mb-2">
                    Vital signs
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border border-[#C9D3DD] rounded-[3px] overflow-hidden">
                      <thead>
                        <tr className="bg-[#D8D2C8]/40 border-b border-[#C9D3DD]">
                          {["Time", "BP", "HR", "Temp", "SpO₂", "UO", "Notes"].map((h) => (
                            <th key={h} className="text-left px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-[#6B6560]">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {vitals.map((v) => (
                          <tr key={v.id} className="border-b border-[#C9D3DD] last:border-0 bg-white/60">
                            <td className="px-3 py-2 text-[#6B6560]">{relative(v.recorded_at)}</td>
                            <td className={cn("px-3 py-2 font-semibold tabular-nums",
                              v.systolic_bp && v.systolic_bp >= 150 ? "text-orange-600" : "text-[#1E1E1E]"
                            )}>
                              {v.systolic_bp}/{v.diastolic_bp}
                            </td>
                            <td className={cn("px-3 py-2 tabular-nums",
                              v.heart_rate && v.heart_rate >= 100 ? "text-orange-600 font-semibold" : "text-[#1E1E1E]"
                            )}>
                              {v.heart_rate ?? "-"}
                            </td>
                            <td className={cn("px-3 py-2 tabular-nums",
                              v.temperature_c && v.temperature_c >= 38.0 ? "text-orange-600 font-semibold" : "text-[#1E1E1E]"
                            )}>
                              {v.temperature_c ? `${v.temperature_c.toFixed(1)}°C` : "-"}
                            </td>
                            <td className="px-3 py-2 text-[#1E1E1E] tabular-nums">{v.spo2_percent ? `${v.spo2_percent}%` : "-"}</td>
                            <td className="px-3 py-2 text-[#1E1E1E] tabular-nums">{v.urine_output_ml ? `${v.urine_output_ml} mL` : "-"}</td>
                            <td className="px-3 py-2 text-[#6B6560]">{v.notes ?? "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Labs */}
              {labs.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#6B6560] mb-2">
                    Laboratory results
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border border-[#C9D3DD] rounded-[3px] overflow-hidden">
                      <thead>
                        <tr className="bg-[#D8D2C8]/40 border-b border-[#C9D3DD]">
                          {["Test", "Result", "Units", "Reference range", "Flag"].map((h) => (
                            <th key={h} className="text-left px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-[#6B6560]">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {labs.map((lab) => (
                          <tr key={lab.id} className="border-b border-[#C9D3DD] last:border-0 bg-white/60">
                            <td className="px-3 py-2 font-medium text-[#1E1E1E]">{lab.test_name}</td>
                            <td className={cn("px-3 py-2 font-semibold tabular-nums",
                              lab.is_critical ? "text-red-600" : lab.is_abnormal ? "text-orange-600" : "text-[#1E1E1E]"
                            )}>
                              {lab.result_value}
                            </td>
                            <td className="px-3 py-2 text-[#6B6560]">{lab.units ?? "-"}</td>
                            <td className="px-3 py-2 text-[#6B6560]">{lab.reference_range ?? "-"}</td>
                            <td className="px-3 py-2">
                              {lab.is_critical ? (
                                <span className="text-[10px] font-medium text-red-700 border border-red-200 bg-red-50 rounded-[2px] px-1.5 py-0">Critical</span>
                              ) : lab.is_abnormal ? (
                                <span className="text-[10px] font-medium text-orange-700 border border-orange-200 bg-orange-50 rounded-[2px] px-1.5 py-0">Abnormal</span>
                              ) : (
                                <span className="text-[10px] text-emerald-600">Normal</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Medications */}
              {medications.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Pill className="h-3.5 w-3.5 text-[#6B6560]" />
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#6B6560]">
                      Medications
                    </p>
                  </div>
                  <div className="space-y-2">
                    {medications.map((med) => (
                      <div
                        key={med.id}
                        className={cn(
                          "p-3 border rounded-[3px] bg-white/60 flex items-start justify-between gap-3",
                          med.is_breastfeeding_flag ? "border-amber-200" : "border-[#C9D3DD]"
                        )}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-[#1E1E1E]">
                              {med.drug_name}
                            </p>
                            {med.generic_name && med.generic_name !== med.drug_name.toLowerCase() && (
                              <p className="text-xs text-[#6B6560]">({med.generic_name})</p>
                            )}
                          </div>
                          <p className="text-xs text-[#6B6560] mt-0.5">
                            {med.dose} {med.route} {med.frequency}
                            {med.indication && ` - ${med.indication}`}
                          </p>
                        </div>
                        {med.is_breastfeeding_flag && (
                          <span className="text-[10px] font-medium border border-amber-200 bg-amber-50 text-amber-700 rounded-[2px] px-1.5 py-0.5 shrink-0">
                            BF caution
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {vitals.length === 0 && labs.length === 0 && medications.length === 0 && (
                <p className="text-sm text-[#6B6560]">No structured data extracted for this case.</p>
              )}
            </div>
          )}

          {activeTab === "followup" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <ListChecks className="h-4 w-4 text-[#B05C6B]" />
                <p className="text-sm font-semibold text-[#1E1E1E]">Follow-up tasks</p>
              </div>

              {tasks.length === 0 ? (
                <p className="text-sm text-[#6B6560]">No follow-up tasks generated for this case.</p>
              ) : (
                <div className="space-y-2">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-4 border border-[#C9D3DD] bg-white/60 rounded-[3px] flex items-start gap-3"
                    >
                      <div className={cn(
                        "h-4 w-4 rounded-full border-2 mt-0.5 shrink-0",
                        task.status === "completed" ? "bg-emerald-500 border-emerald-500" : "border-[#C9D3DD]"
                      )} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="text-sm font-medium text-[#1E1E1E]">{task.title}</p>
                          <span className={cn(
                            "text-[10px] font-medium",
                            task.urgency === "within_24h" ? "text-orange-600" :
                            task.urgency === "within_48h" ? "text-amber-600" : "text-[#6B6560]"
                          )}>
                            {task.urgency?.replace(/_/g, " ")}
                          </span>
                        </div>
                        {task.description && (
                          <p className="text-xs text-[#6B6560]">{task.description}</p>
                        )}
                        {task.due_date && (
                          <p className="text-xs text-[#6B6560] mt-1">Due: {task.due_date}</p>
                        )}
                      </div>
                      <span className={cn(
                        "text-[10px] font-medium border rounded-[2px] px-1.5 py-0.5 shrink-0",
                        task.status === "completed" ? "border-emerald-200 bg-emerald-50 text-emerald-700" :
                        task.status === "in_progress" ? "border-blue-200 bg-blue-50 text-blue-700" :
                        "border-[#C9D3DD] text-[#6B6560]"
                      )}>
                        {task.status.replace("_", " ")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function splitFlagNarrative(description: string, reasoning: string | null): {
  summary: string;
  detailBlocks: string[];
} {
  const parts = description
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const summary = parts[0] ?? description.trim();
  const tail = parts.slice(1);
  const detailBlocks = [...tail, reasoning?.trim()].filter(Boolean) as string[];

  return { summary, detailBlocks };
}

function FlagCard({ flag }: { flag: RiskFlag }) {
  const [expanded, setExpanded] = useState(true);
  const evidenceSources = flag.evidence_sources as Array<{
    type: string; label: string; text: string;
  }> ?? [];
  const suggestedActions = flag.suggested_actions as Array<{
    action: string; urgency: string;
  }> ?? [];

  const { summary, detailBlocks } = splitFlagNarrative(
    flag.description,
    flag.ai_reasoning
  );
  const hasDetail = detailBlocks.length > 0;

  return (
    <div className={cn(
      "border rounded-[3px] overflow-hidden",
      flag.severity === "high" ? "border-orange-200" :
      flag.severity === "critical" ? "border-red-200" :
      "border-[#C9D3DD]"
    )}>
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-start gap-3 p-4 text-left hover:bg-white/30 transition-colors"
      >
        <span className={cn(
          "inline-flex items-center gap-1.5 border rounded-[3px] px-2 py-0.5 text-xs font-medium shrink-0 mt-0.5",
          SEV_BADGE[flag.severity]
        )}>
          <span className={cn("h-1.5 w-1.5 rounded-full", SEV_DOT[flag.severity])} />
          {flag.severity.charAt(0).toUpperCase() + flag.severity.slice(1)}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[#1E1E1E] leading-snug">{flag.title}</p>
          <p className="text-xs text-[#6B6560] mt-0.5">
            {flag.risk_type.replace(/-/g, " ")} ·{" "}
            {flag.confidence != null ? `${Math.round(flag.confidence * 100)}%` : "-"} signal confidence
          </p>
        </div>
        <div className="flex items-center gap-2 ml-2 shrink-0">
          <span className="text-[10px] text-[#6B6560] border border-[#C9D3DD] rounded-[2px] px-1.5 py-0.5">
            Unreviewed
          </span>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-[#6B6560]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#6B6560]" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-[#C9D3DD]/60 bg-white/40">
          <div className="pt-4 space-y-2">
            <p className="text-sm text-[#3D3835] leading-relaxed">{summary}</p>
            {hasDetail && (
              <details className="rounded-[3px] border border-[#C9D3DD] bg-white/60 text-left group">
                <summary className="cursor-pointer list-none px-3 py-2 text-xs font-semibold text-[#6B6560] marker:content-none [&::-webkit-details-marker]:hidden flex items-center gap-2">
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 transition-transform group-open:rotate-180 text-[#B05C6B]" aria-hidden />
                  Clinical detail and guideline references
                </summary>
                <div className="px-3 pb-3 pt-0 border-t border-[#C9D3DD]/70 space-y-3">
                  {detailBlocks.map((block, i) => (
                    <p key={i} className="text-xs text-[#3D3835] leading-relaxed whitespace-pre-wrap">
                      {block}
                    </p>
                  ))}
                </div>
              </details>
            )}
          </div>

          {/* Evidence */}
          {evidenceSources.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6B6560] mb-2">
                Source evidence
              </p>
              <div className="space-y-1.5">
                {evidenceSources.map((ev, i) => (
                  <div key={i} className="flex gap-3 items-start text-xs">
                    <span className={cn(
                      "font-medium rounded-[2px] px-1.5 py-0 text-[10px] border shrink-0 mt-0.5",
                      ev.type === "vital" ? "border-blue-200 bg-blue-50 text-blue-700" :
                      ev.type === "lab" ? "border-purple-200 bg-purple-50 text-purple-700" :
                      ev.type === "medication" ? "border-amber-200 bg-amber-50 text-amber-700" :
                      "border-[#C9D3DD] bg-[#FAF7F3] text-[#6B6560]"
                    )}>
                      {ev.type}
                    </span>
                    <div>
                      <span className="font-medium text-[#6B6560]">{ev.label}: </span>
                      <span className="text-[#3D3835]">{ev.text}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Suggested actions */}
          {suggestedActions.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6B6560] mb-2">
                Suggested review actions
              </p>
              <ul className="space-y-1.5">
                {suggestedActions.map((action, i) => (
                  <li key={i} className="flex gap-2.5 items-start text-xs">
                    <span className={cn(
                      "font-semibold shrink-0 mt-0.5 text-[10px]",
                      action.urgency === "urgent" ? "text-red-500" :
                      action.urgency === "elevated" ? "text-orange-500" :
                      "text-[#6B6560]"
                    )}>
                      {action.urgency === "urgent" ? "▲" : "→"}
                    </span>
                    <span className="text-[#3D3835] leading-relaxed">{action.action}</span>
                    <span className={cn(
                      "text-[10px] shrink-0 ml-auto",
                      URGENCY_COLOR[action.urgency] ?? "text-[#6B6560]"
                    )}>
                      {action.urgency}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Review actions (disabled in demo) */}
          <div className="flex items-center gap-2 pt-2 border-t border-[#C9D3DD]/60">
            <p className="text-[10px] text-[#6B6560]">Clinician review:</p>
            <button className="flex items-center gap-1 text-xs font-medium border border-emerald-200 text-emerald-700 rounded-[3px] px-2.5 py-1 bg-emerald-50 opacity-60 cursor-default" disabled>
              <CheckCircle className="h-3 w-3" />
              Confirm
            </button>
            <button className="flex items-center gap-1 text-xs font-medium border border-[#C9D3DD] text-[#6B6560] rounded-[3px] px-2.5 py-1 opacity-60 cursor-default" disabled>
              <HelpCircle className="h-3 w-3" />
              Needs info
            </button>
            <button className="flex items-center gap-1 text-xs font-medium border border-[#C9D3DD] text-[#6B6560] rounded-[3px] px-2.5 py-1 opacity-60 cursor-default" disabled>
              <XCircle className="h-3 w-3" />
              Dismiss
            </button>
            <span className="text-[10px] text-[#B05C6B] ml-auto">Sign in to review</span>
          </div>
        </div>
      )}
    </div>
  );
}
