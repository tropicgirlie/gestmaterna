"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import { RiskFlag } from "./RiskFlag";
import { Button } from "@/components/ui/button";
import { cn, sortFlagsBySeverity } from "@/lib/utils";
import type { RiskFlag as RiskFlagType, FlagReviewStatus } from "@/types/database";

interface RiskPanelProps {
  flags: RiskFlagType[];
  onReviewFlag?: (flagId: string, status: FlagReviewStatus, note?: string) => Promise<void>;
  showFilters?: boolean;
  className?: string;
}

type FilterOption = "all" | "unreviewed" | "confirmed" | "dismissed";

export function RiskPanel({ flags, onReviewFlag, showFilters = true, className }: RiskPanelProps) {
  const [filter, setFilter] = useState<FilterOption>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const sorted = sortFlagsBySeverity(flags);
  const filtered =
    filter === "all"
      ? sorted
      : sorted.filter((f) => {
          if (filter === "unreviewed") return f.review_status === "unreviewed";
          if (filter === "confirmed") return f.review_status === "confirmed";
          if (filter === "dismissed") return f.review_status === "dismissed";
          return true;
        });

  const unreviewedCount = flags.filter((f) => f.review_status === "unreviewed").length;
  const hasUrgent = flags.some((f) => f.severity === "critical" || f.severity === "high");

  const handleReview = async (
    flagId: string,
    status: FlagReviewStatus,
    note?: string
  ) => {
    if (!onReviewFlag) return;
    setUpdatingId(flagId);
    startTransition(async () => {
      await onReviewFlag(flagId, status, note);
      setUpdatingId(null);
    });
  };

  if (flags.length === 0) {
    return (
      <div className={cn("py-8 text-center", className)}>
        <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-3" />
        <p className="text-sm font-medium text-foreground">No risk flags identified</p>
        <p className="text-xs text-muted-foreground mt-1">
          Review the clinical note and structured data for completeness.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      {/* Summary bar */}
      {hasUrgent && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-sm bg-orange-50 border border-orange-200">
          <AlertTriangle className="h-4 w-4 text-orange-600 shrink-0" />
          <p className="text-xs text-orange-700 font-medium">
            High-priority signals present — clinician review required
          </p>
        </div>
      )}

      {/* Filters */}
      {showFilters && flags.length > 2 && (
        <div className="flex items-center gap-1 flex-wrap">
          {(["all", "unreviewed", "confirmed", "dismissed"] as FilterOption[]).map(
            (opt) => {
              const labels: Record<FilterOption, string> = {
                all: `All (${flags.length})`,
                unreviewed: `Unreviewed (${unreviewedCount})`,
                confirmed: "Confirmed",
                dismissed: "Dismissed",
              };
              return (
                <button
                  key={opt}
                  onClick={() => setFilter(opt)}
                  className={cn(
                    "px-2.5 py-1 text-xs rounded-sm border transition-colors",
                    filter === opt
                      ? "bg-foreground text-background border-foreground"
                      : "border-materna-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
                  )}
                >
                  {labels[opt]}
                </button>
              );
            }
          )}
        </div>
      )}

      {/* Flags list */}
      <div className="space-y-2">
        {filtered.map((flag) => (
          <RiskFlag
            key={flag.id}
            flag={flag}
            onReview={onReviewFlag ? handleReview : undefined}
            isUpdating={updatingId === flag.id || isPending}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-xs text-muted-foreground text-center py-4">
          No flags match the current filter.
        </p>
      )}
    </div>
  );
}
