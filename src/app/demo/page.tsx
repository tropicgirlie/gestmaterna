import Link from "next/link";
import {
  AlertTriangle,
  Clock,
  CheckCircle2,
  Folders,
  ArrowRight,
  Activity,
} from "lucide-react";
import { ALL_DEMO_CASES, DEMO_DATA_BY_CASE, DEMO_ORG } from "@/lib/demo-data";
import { cn, STAGE_LABELS } from "@/lib/utils";
import type { Case } from "@/types/database";

export const dynamic = "force-dynamic";

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const PRIORITY_BAR: Record<string, string> = {
  critical: "bg-red-500",
  urgent: "bg-orange-400",
  elevated: "bg-amber-400",
  routine: "bg-stone-300",
};

const PRIORITY_BADGE: Record<string, string> = {
  critical: "border-red-200 bg-red-50 text-red-700",
  urgent: "border-orange-200 bg-orange-50 text-orange-700",
  elevated: "border-amber-200 bg-amber-50 text-amber-700",
  routine: "border-stone-200 bg-stone-50 text-stone-500",
};

const FLAG_SEV: Record<string, string> = {
  critical: "border-red-200 bg-red-50 text-red-700",
  high: "border-orange-200 bg-orange-50 text-orange-700",
  moderate: "border-amber-200 bg-amber-50 text-amber-700",
  low: "border-stone-200 bg-stone-50 text-stone-500",
};

function relative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.round(diff / 3600000);
  if (h < 1) return "< 1h ago";
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

export default function DemoDashboardPage() {
  const totalFlags = ALL_DEMO_CASES.reduce(
    (sum, c) => sum + c.flag_count_high + c.flag_count_critical + c.flag_count_moderate,
    0
  );
  const urgentCases = ALL_DEMO_CASES.filter(
    (c) => c.priority === "urgent" || c.priority === "critical"
  );
  const totalHigh = ALL_DEMO_CASES.reduce(
    (sum, c) => sum + c.flag_count_high + c.flag_count_critical,
    0
  );

  return (
    <div className="flex flex-col flex-1 bg-[#F5F1EB]">
      {/* Top bar */}
      <div className="border-b border-[#C9D3DD] bg-[#F5F1EB] sticky top-0 z-10">
        <div className="px-6 h-12 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-[#1E1E1E]">Dashboard</p>
            <p className="text-[10px] text-[#6B6560]">{DEMO_ORG.name}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#B05C6B] font-medium border border-[#B05C6B]/30 rounded-[3px] px-2 py-0.5 bg-[rgba(176,92,107,0.06)]">
              Demo mode
            </span>
            <Link
              href="/login"
              className="text-xs font-medium border border-[#C9D3DD] rounded-[3px] px-3 py-1.5 hover:bg-[#D8D2C8] transition-colors text-[#1E1E1E]"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto px-5 py-6 space-y-6">

          {/* Greeting + context */}
          <div className="border-b border-[#C9D3DD] pb-5">
            <h1 className="font-serif text-[1.6rem] text-[#1E1E1E] leading-tight mb-1">
              {getGreeting()}
            </h1>
            <p className="text-sm text-[#6B6560]">
              {ALL_DEMO_CASES.length} active cases · {totalHigh} high-priority flags awaiting review ·{" "}
              {DEMO_ORG.name}
            </p>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                label: "Open cases",
                value: ALL_DEMO_CASES.length,
                icon: Folders,
                sub: "This month",
                color: "text-[#1E1E1E]",
              },
              {
                label: "Urgent / elevated",
                value: urgentCases.length,
                icon: AlertTriangle,
                sub: "Needs priority review",
                color: "text-orange-600",
              },
              {
                label: "Flags unreviewed",
                value: totalFlags,
                icon: Clock,
                sub: `${totalHigh} high-priority`,
                color: totalHigh > 0 ? "text-orange-600" : "text-[#1E1E1E]",
              },
              {
                label: "Reviewed today",
                value: 0,
                icon: CheckCircle2,
                sub: "Confirmed or dismissed",
                color: "text-emerald-600",
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="p-4 rounded-[3px] border border-[#C9D3DD] bg-white/60"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className={cn("h-3.5 w-3.5", stat.color)} />
                    <span className="text-xs text-[#6B6560]">{stat.label}</span>
                  </div>
                  <p className={cn("text-2xl font-semibold tabular-nums", stat.color)}>
                    {stat.value}
                  </p>
                  <p className="text-[10px] text-[#6B6560] mt-0.5">{stat.sub}</p>
                </div>
              );
            })}
          </div>

          {/* Risk signal summary */}
          <div className="bg-[#2A2422] rounded-[3px] p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#B05C6B]" />
                <p className="text-sm font-semibold text-white">Active risk signals</p>
              </div>
              <span className="text-xs text-white/40">{totalFlags} total · 0 reviewed</span>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              {ALL_DEMO_CASES.map((c) => {
                const data = DEMO_DATA_BY_CASE[c.id];
                const firstFlag = data?.flags[0];
                return (
                  <Link
                    key={c.id}
                    href={`/demo/case/${c.id}`}
                    className="p-3 bg-white/6 border border-white/10 rounded-[3px] hover:bg-white/10 transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="font-mono text-[10px] text-white/45">{c.reference_code}</span>
                      <span className={cn(
                        "text-[10px] font-medium border rounded-[2px] px-1.5 py-0 shrink-0",
                        PRIORITY_BADGE[c.priority]
                      )}>
                        {c.priority}
                      </span>
                    </div>
                    {firstFlag && (
                      <p className="text-xs text-white/80 leading-snug mb-2 line-clamp-2">
                        {firstFlag.title}
                      </p>
                    )}
                    <div className="flex items-center gap-1.5">
                      {c.flag_count_high > 0 && (
                        <span className={cn("text-[10px] border rounded-[2px] px-1.5 py-0 font-medium", FLAG_SEV.high)}>
                          {c.flag_count_high} high
                        </span>
                      )}
                      {c.flag_count_moderate > 0 && (
                        <span className={cn("text-[10px] border rounded-[2px] px-1.5 py-0 font-medium", FLAG_SEV.moderate)}>
                          {c.flag_count_moderate} mod
                        </span>
                      )}
                      <ArrowRight className="h-3 w-3 text-white/25 ml-auto group-hover:text-white/50 transition-colors" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Case list */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-[#1E1E1E]">All cases</h2>
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#6B6560]">{ALL_DEMO_CASES.length} cases</span>
              </div>
            </div>

            <div className="space-y-2">
              {ALL_DEMO_CASES.map((c) => (
                <DemoCaseRow key={c.id} c={c} />
              ))}
            </div>
          </section>

          {/* CTA */}
          <div className="border border-dashed border-[#B05C6B]/40 rounded-[3px] p-5 text-center">
            <p className="text-sm text-[#3D3835] mb-1 font-medium">Ready to use Materna with your cases?</p>
            <p className="text-xs text-[#6B6560] mb-4">Sign in to your clinical account or request access for your organisation.</p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-[#2A2422] text-white text-sm font-medium rounded-[3px] px-4 py-2 hover:bg-[#3d3330] transition-colors"
            >
              Sign in to clinical portal
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function DemoCaseRow({ c }: { c: Case }) {
  const data = DEMO_DATA_BY_CASE[c.id];
  const latestVital = data?.vitals[data.vitals.length - 1];
  const criticalLabs = data?.labs.filter((l) => l.is_critical);
  const hasHighPriority = c.flag_count_critical > 0 || c.flag_count_high > 0;

  return (
    <Link
      href={`/demo/case/${c.id}`}
      className="flex items-stretch gap-0 rounded-[3px] border border-[#C9D3DD] bg-white/60 hover:bg-white/90 transition-colors group overflow-hidden"
    >
      {/* Priority left bar */}
      <div className={cn("w-1 shrink-0", PRIORITY_BAR[c.priority])} aria-hidden="true" />

      <div className="flex flex-1 items-center gap-4 p-3.5 pl-4 min-w-0">
        {/* Case info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono text-[#6B6560]">{c.reference_code}</span>
            <span className={cn(
              "text-[10px] border rounded-[2px] px-1.5 py-0 font-medium",
              PRIORITY_BADGE[c.priority]
            )}>
              {c.priority}
            </span>
          </div>
          <p className="text-sm font-semibold text-[#1E1E1E] leading-snug">
            {STAGE_LABELS[c.stage]}
            {c.days_postpartum != null && (
              <span className="text-[#6B6560] font-normal"> - POD{c.days_postpartum}</span>
            )}
          </p>
          <p className="text-xs text-[#6B6560] mt-0.5">{relative(c.updated_at)}</p>
        </div>

        {/* Mini vitals if available */}
        {latestVital && (
          <div className="hidden md:flex items-center gap-3 shrink-0 text-xs">
            {latestVital.systolic_bp && (
              <div className="text-center">
                <p className={cn(
                  "font-semibold tabular-nums",
                  latestVital.systolic_bp >= 150 ? "text-orange-600" : "text-[#1E1E1E]"
                )}>
                  {latestVital.systolic_bp}/{latestVital.diastolic_bp}
                </p>
                <p className="text-[10px] text-[#6B6560]">BP mmHg</p>
              </div>
            )}
            {latestVital.temperature_c && (
              <div className="text-center">
                <p className={cn(
                  "font-semibold tabular-nums",
                  latestVital.temperature_c >= 38.0 ? "text-orange-600" : "text-[#1E1E1E]"
                )}>
                  {latestVital.temperature_c.toFixed(1)}°C
                </p>
                <p className="text-[10px] text-[#6B6560]">Temp</p>
              </div>
            )}
          </div>
        )}

        {/* Critical labs */}
        {criticalLabs && criticalLabs.length > 0 && (
          <div className="hidden lg:flex flex-col gap-1 shrink-0">
            {criticalLabs.slice(0, 2).map((lab) => (
              <span key={lab.id} className="text-[10px] text-orange-700 border border-orange-200 bg-orange-50 rounded-[2px] px-1.5 py-0 font-medium">
                {lab.test_name} {lab.result_value} {lab.units}
              </span>
            ))}
          </div>
        )}

        {/* Flags summary */}
        <div className="flex items-center gap-1.5 shrink-0">
          {c.flag_count_critical > 0 && (
            <span className={cn("text-[10px] border rounded-[2px] px-1.5 py-0 font-medium", FLAG_SEV.critical)}>
              {c.flag_count_critical} critical
            </span>
          )}
          {c.flag_count_high > 0 && (
            <span className={cn("text-[10px] border rounded-[2px] px-1.5 py-0 font-medium", FLAG_SEV.high)}>
              {c.flag_count_high} high
            </span>
          )}
          {c.flag_count_moderate > 0 && (
            <span className={cn("text-[10px] border rounded-[2px] px-1.5 py-0 font-medium", FLAG_SEV.moderate)}>
              {c.flag_count_moderate} mod
            </span>
          )}
          {!hasHighPriority && c.flag_count_moderate === 0 && (
            <span className="text-[10px] text-[#6B6560]">No flags</span>
          )}
        </div>

        {/* Status */}
        <div className="shrink-0 hidden sm:flex items-center gap-1.5">
          <span className={cn(
            "h-1.5 w-1.5 rounded-full",
            c.status === "open" ? "bg-orange-400" : "bg-emerald-400"
          )} />
          <span className="text-xs text-[#6B6560]">{c.status}</span>
        </div>

        <ArrowRight className="h-4 w-4 text-[#C9D3DD] group-hover:text-[#6B6560] transition-colors shrink-0" />
      </div>
    </Link>
  );
}
