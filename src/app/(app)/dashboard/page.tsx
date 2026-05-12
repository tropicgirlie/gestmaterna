import { Suspense } from "react";
import Link from "next/link";
import {
  FilePlus,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Folders,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { TopBar } from "@/components/layout/TopBar";
import { RiskBadge } from "@/components/risk/RiskBadge";
import { LoadingState, CaseCardSkeleton } from "@/components/common/LoadingState";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import {
  cn,
  formatRelative,
  PRIORITY_COLORS,
  STAGE_LABELS,
} from "@/lib/utils";
import type { Case, FlagSeverity } from "@/types/database";

export const dynamic = "force-dynamic";

async function DashboardContent() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Get user's organization
  const { data: membership } = await supabase
    .from("memberships")
    .select("organization_id, role, organizations(name)")
    .eq("user_id", user!.id)
    .single();

  // Get profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, title")
    .eq("id", user!.id)
    .single();

  const orgId = membership?.organization_id;

  // Get cases with flag counts
  const { data: cases, error } = await supabase
    .from("cases")
    .select("*")
    .eq("organization_id", orgId ?? "")
    .order("updated_at", { ascending: false })
    .limit(50);

  if (error) throw error;

  const casesData = (cases as Case[]) ?? [];

  // Summary stats
  const openCases = casesData.filter((c) => c.status === "open");
  const urgentCases = casesData.filter((c) =>
    c.priority === "urgent" || c.priority === "critical"
  );
  const unreviewedFlags = casesData.reduce(
    (sum, c) => sum + c.flag_count_high + c.flag_count_critical,
    0
  );

  return (
    <>
      <TopBar
        title="Dashboard"
        subtitle={
          (membership?.organizations as { name?: string })?.name ?? undefined
        }
        userDisplayName={profile?.display_name}
        actions={
          <Button asChild size="sm">
            <Link href="/cases/new">
              <FilePlus className="h-4 w-4" />
              New review
            </Link>
          </Button>
        }
      />

      <div className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto px-5 py-6 space-y-6">
          {/* Summary stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                label: "Open cases",
                value: openCases.length,
                icon: Folders,
                color: "text-foreground",
              },
              {
                label: "Urgent / Critical",
                value: urgentCases.length,
                icon: AlertTriangle,
                color: urgentCases.length > 0 ? "text-orange-600" : "text-muted-foreground",
              },
              {
                label: "High-priority flags",
                value: unreviewedFlags,
                icon: Clock,
                color: unreviewedFlags > 0 ? "text-orange-600" : "text-muted-foreground",
              },
              {
                label: "Reviewed today",
                value: casesData.filter(
                  (c) =>
                    c.status === "reviewed" &&
                    new Date(c.updated_at).toDateString() ===
                      new Date().toDateString()
                ).length,
                icon: CheckCircle2,
                color: "text-emerald-600",
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="p-4 rounded-sm border border-materna-border bg-card"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <Icon className={cn("h-4 w-4", stat.color)} />
                    <span className="text-xs text-muted-foreground">
                      {stat.label}
                    </span>
                  </div>
                  <p className={cn("text-2xl font-semibold font-sans", stat.color)}>
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Case list */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-foreground">
                Recent cases
              </h2>
              <span className="text-xs text-muted-foreground">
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
      className="flex items-center gap-4 p-3.5 rounded-sm border border-materna-border bg-card hover:bg-materna-surface/30 transition-colors group"
    >
      {/* Priority indicator */}
      <div
        className={cn(
          "h-full w-0.5 rounded-full self-stretch shrink-0",
          c.priority === "critical" && "bg-red-500",
          c.priority === "urgent" && "bg-orange-400",
          c.priority === "elevated" && "bg-amber-400",
          c.priority === "routine" && "bg-stone-300"
        )}
        aria-hidden="true"
      />

      {/* Case info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-mono text-muted-foreground">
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
        </div>
        <p className="text-sm font-medium text-foreground">
          {STAGE_LABELS[c.stage]}
          {c.days_postpartum != null && (
            <span className="text-muted-foreground font-normal">
              {" "}— POD{c.days_postpartum}
            </span>
          )}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          Updated {formatRelative(c.updated_at)}
        </p>
      </div>

      {/* Flags summary */}
      <div className="flex items-center gap-1.5 shrink-0">
        {c.flag_count_critical > 0 && (
          <RiskBadge severity="critical" showDot={false}>{c.flag_count_critical}</RiskBadge>
        )}
        {c.flag_count_high > 0 && (
          <RiskBadge severity="high" showDot={false}>{c.flag_count_high}</RiskBadge>
        )}
        {c.flag_count_moderate > 0 && (
          <RiskBadge severity="moderate" showDot={false}>{c.flag_count_moderate}</RiskBadge>
        )}
        {!hasHighPriority && c.flag_count_moderate === 0 && (
          <RiskBadge severity="low" showDot={false} />
        )}
      </div>

      {/* Status */}
      <div className="shrink-0 hidden sm:block">
        <span
          className={cn(
            "text-xs font-medium",
            c.status === "open" && "text-foreground",
            c.status === "reviewed" && "text-emerald-600",
            c.status === "escalated" && "text-orange-600",
            c.status === "closed" && "text-muted-foreground"
          )}
        >
          {c.status}
        </span>
      </div>
    </Link>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <>
          <div className="h-12 border-b border-materna-border bg-materna-paper" />
          <div className="max-w-5xl mx-auto px-5 py-6 space-y-3">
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
