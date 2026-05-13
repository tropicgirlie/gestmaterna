import { Suspense } from "react";
import Link from "next/link";
import {
  FilePlus,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Folders,
  ArrowRight,
  Activity,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { TopBar } from "@/components/layout/TopBar";
import { LoadingState, CaseCardSkeleton } from "@/components/common/LoadingState";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import {
  cn,
  formatRelative,
  STAGE_LABELS,
} from "@/lib/utils";
import type { Case, VitalSigns, LabResult } from "@/types/database";

export const dynamic = "force-dynamic";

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

async function DashboardContent() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: membership } = await supabase
    .from("memberships")
    .select("organization_id, role, organizations(name)")
    .eq("user_id", user!.id)
    .single();

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, title")
    .eq("id", user!.id)
    .single();

  const orgId = membership?.organization_id;

  const { data: cases, error } = await supabase
    .from("cases")
    .select("*")
    .eq("organization_id", orgId ?? "")
    .order("updated_at", { ascending: false })
    .limit(50);

  if (error) throw error;

  const casesData = (cases as Case[]) ?? [];
  const orgName = (membership?.organizations as { name?: string })?.name;
  const displayName = profile?.display_name;
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const openCases = casesData.filter((c) => c.status === "open");
  const urgentCases = casesData.filter(
    (c) => c.priority === "urgent" || c.priority === "critical"
  );
  const totalHighFlags = casesData.reduce(
    (sum, c) => sum + c.flag_count_high + c.flag_count_critical,
    0
  );
  const reviewedToday = casesData.filter(
    (c) =>
      c.status === "reviewed" &&
      new Date(c.updated_at).toDateString() === new Date().toDateString()
  ).length;

  return (
    <>
      <TopBar
        title="Dashboard"
        subtitle={orgName}
        userDisplayName={displayName}
        actions={
          <Button asChild size="sm">
            <Link href="/cases/new">
              <FilePlus className="h-4 w-4" />
              New review
            </Link>
          </Button>
        }
      />

      <div className="flex-1 overflow-auto bg-[#F5F1EB]">
        <div className="max-w-5xl mx-auto px-5 py-6 space-y-6">

          {/* Greeting */}
          <div className="border-b border-[#C9D3DD] pb-5">
            <h1 className="font-serif text-[1.5rem] text-[#1E1E1E] leading-tight mb-1">
              {greeting}{displayName ? `, ${displayName}` : ""}
            </h1>
            <p className="text-sm text-[#6B6560]">
              {openCases.length} open case{openCases.length !== 1 && "s"} ·{" "}
              {totalHighFlags} high-priority flag{totalHighFlags !== 1 && "s"} awaiting review
              {orgName && ` · ${orgName}`}
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                label: "Open cases",
                value: openCases.length,
                icon: Folders,
                sub: "Active reviews",
                color: "text-[#1E1E1E]",
              },
              {
                label: "Urgent / elevated",
                value: urgentCases.length,
                icon: AlertTriangle,
                sub: urgentCases.length > 0 ? "Priority review needed" : "None at this time",
                color: urgentCases.length > 0 ? "text-orange-600" : "text-[#6B6560]",
              },
              {
                label: "Flags unreviewed",
                value: totalHighFlags,
                icon: Clock,
                sub: "High + critical",
                color: totalHighFlags > 0 ? "text-orange-600" : "text-[#6B6560]",
              },
              {
                label: "Reviewed today",
                value: reviewedToday,
                icon: CheckCircle2,
                sub: "Confirmed or closed",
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
                  <p className={cn("text-2xl font-semibold tabular-nums leading-none", stat.color)}>
                    {stat.value}
                  </p>
                  <p className="text-[10px] text-[#6B6560] mt-1">{stat.sub}</p>
                </div>
              );
            })}
          </div>

          {/* Urgent cases panel */}
          {urgentCases.length > 0 && (
            <div className="bg-[#2A2422] rounded-[3px] p-5">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="h-4 w-4 text-[#B05C6B]" />
                <p className="text-sm font-semibold text-white">
                  Active risk signals - {urgentCases.length} urgent case{urgentCases.length !== 1 && "s"}
                </p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {urgentCases.map((c) => (
                  <Link
                    key={c.id}
                    href={`/cases/${c.id}`}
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
                    <p className="text-xs text-white/80 leading-snug mb-2">
                      {STAGE_LABELS[c.stage]}
                      {c.days_postpartum != null && ` - POD${c.days_postpartum}`}
                    </p>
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
                ))}
              </div>
            </div>
          )}

          {/* Case list */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-[#1E1E1E]">All cases</h2>
              <span className="text-xs text-[#6B6560]">
                {casesData.length} case{casesData.length !== 1 && "s"}
              </span>
            </div>

            {casesData.length === 0 ? (
              <EmptyState
                icon={Folders}
                title="No cases yet"
                description="Submit a clinical note to start a maternal risk review."
                action={
                  <Button asChild size="sm">
                    <Link href="/cases/new">
                      <FilePlus className="h-4 w-4" />
                      Create first case
                    </Link>
                  </Button>
                }
              />
            ) : (
              <div className="space-y-2">
                {casesData.map((c) => (
                  <CaseRow key={c.id} c={c} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function CaseRow({ c }: { c: Case }) {
  const hasHighPriority = c.flag_count_critical > 0 || c.flag_count_high > 0;

  return (
    <Link
      href={`/cases/${c.id}`}
      className="flex items-stretch gap-0 rounded-[3px] border border-[#C9D3DD] bg-white/60 hover:bg-white/90 transition-colors group overflow-hidden"
    >
      <div className={cn("w-1 shrink-0", PRIORITY_BAR[c.priority])} aria-hidden="true" />

      <div className="flex flex-1 items-center gap-4 p-3.5 pl-4 min-w-0">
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
          <p className="text-xs text-[#6B6560] mt-0.5">{formatRelative(c.updated_at)}</p>
        </div>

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

        <div className="shrink-0 hidden sm:flex items-center gap-1.5">
          <span className={cn(
            "h-1.5 w-1.5 rounded-full",
            c.status === "open" ? "bg-orange-400" :
            c.status === "reviewed" ? "bg-emerald-400" :
            "bg-stone-300"
          )} />
          <span className="text-xs text-[#6B6560]">{c.status}</span>
        </div>

        <ArrowRight className="h-4 w-4 text-[#C9D3DD] group-hover:text-[#6B6560] transition-colors shrink-0" />
      </div>
    </Link>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <>
          <div className="h-12 border-b border-[#C9D3DD] bg-[#F5F1EB]" />
          <div className="max-w-5xl mx-auto px-5 py-6 space-y-3">
            <LoadingState message="Loading cases…" />
            {[1, 2, 3].map((i) => (
              <CaseCardSkeleton key={i} />
            ))}
          </div>
        </>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
