"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, CheckCircle2, XCircle, HelpCircle, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { RiskBadge } from "./RiskBadge";
import { EvidenceReference } from "./EvidenceReference";
import { Button } from "@/components/ui/button";
import { cn, RISK_TYPE_LABELS, confidenceLabel, confidenceColor, formatRelative } from "@/lib/utils";
import type { RiskFlag as RiskFlagType } from "@/types/database";

interface RiskFlagProps {
  flag: RiskFlagType;
  onReview?: (flagId: string, status: "confirmed" | "dismissed" | "needs_more_info", note?: string) => void;
  isUpdating?: boolean;
  className?: string;
}

const REVIEW_STATUS_CONFIG = {
  unreviewed: {
    label: "Awaiting review",
    icon: AlertCircle,
    className: "text-muted-foreground",
  },
  confirmed: {
    label: "Confirmed",
    icon: CheckCircle2,
    className: "text-emerald-600",
  },
  dismissed: {
    label: "Dismissed",
    icon: XCircle,
    className: "text-stone-400",
  },
  needs_more_info: {
    label: "Needs more info",
    icon: HelpCircle,
    className: "text-amber-600",
  },
};

export function RiskFlag({ flag, onReview, isUpdating, className }: RiskFlagProps) {
  const [expanded, setExpanded] = useState(false);
  const reviewConfig = REVIEW_STATUS_CONFIG[flag.review_status];
  const ReviewIcon = reviewConfig.icon;
  const isDismissed = flag.review_status === "dismissed";

  const evidenceSources = Array.isArray(flag.evidence_sources)
    ? flag.evidence_sources
    : [];
  const suggestedActions = Array.isArray(flag.suggested_actions)
    ? flag.suggested_actions
    : [];

  return (
    <article
      className={cn(
        "rounded-sm border transition-all",
        isDismissed
          ? "border-stone-200 bg-stone-50/50 opacity-60"
          : "border-materna-border bg-card",
        className
      )}
      aria-label={`Risk flag: ${flag.title}`}
    >
      {/* Header row */}
      <div className="flex items-start gap-3 p-3.5">
        <RiskBadge severity={flag.severity} className="mt-0.5 shrink-0" />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={cn(
              "text-sm font-semibold leading-snug",
              isDismissed && "line-through text-muted-foreground"
            )}>
              {flag.title}
            </h3>
            <div className="flex items-center gap-1 shrink-0">
              <ReviewIcon
                className={cn("h-3.5 w-3.5", reviewConfig.className)}
                aria-hidden="true"
              />
              <span className={cn("text-xs", reviewConfig.className)}>
                {reviewConfig.label}
              </span>
            </div>
          </div>

          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            {RISK_TYPE_LABELS[flag.risk_type] ?? flag.risk_type}
          </p>
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="shrink-0 p-1 rounded-sm text-muted-foreground hover:text-foreground transition-colors"
          aria-label={expanded ? "Collapse details" : "Expand details"}
          aria-expanded={expanded}
        >
          {expanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Expanded content */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-3.5 pb-3.5 space-y-4 border-t border-materna-border pt-3.5">
              {/* Description */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">
                  Clinical signal
                </h4>
                <p className="text-sm leading-relaxed">{flag.description}</p>
              </div>

              {/* Evidence */}
              {evidenceSources.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    Source evidence
                  </h4>
                  <div className="space-y-1.5">
                    {evidenceSources.map((src, i) => (
                      <EvidenceReference key={i} source={src} />
                    ))}
                  </div>
                </div>
              )}

              {/* Suggested actions */}
              {suggestedActions.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    Suggested review actions
                  </h4>
                  <ul className="space-y-1.5">
                    {suggestedActions.map((action, i) => {
                      const urgencyColor =
                        action.urgency === "urgent"
                          ? "text-orange-700"
                          : action.urgency === "elevated"
                          ? "text-amber-700"
                          : "text-stone-600";
                      return (
                        <li key={i} className="flex gap-2 items-start text-sm">
                          <span className={cn("text-xs font-medium mt-0.5 shrink-0 w-14", urgencyColor)}>
                            {action.urgency === "urgent"
                              ? "Urgent"
                              : action.urgency === "elevated"
                              ? "Elevated"
                              : "Routine"}
                          </span>
                          <span className="text-foreground leading-relaxed">
                            {action.action}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Confidence */}
              {flag.confidence !== null && (
                <p className={cn("text-xs", confidenceColor(flag.confidence))}>
                  Signal: {confidenceLabel(flag.confidence)}
                  {flag.ai_model && (
                    <span className="text-muted-foreground/70 ml-1">
                      · {flag.ai_model}
                    </span>
                  )}
                </p>
              )}

              {/* Clinician review actions */}
              {onReview && flag.review_status === "unreviewed" && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    variant="clinical"
                    size="sm"
                    onClick={() => onReview(flag.id, "confirmed")}
                    disabled={isUpdating}
                    className="text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Confirm
                  </Button>
                  <Button
                    variant="clinical"
                    size="sm"
                    onClick={() => onReview(flag.id, "needs_more_info")}
                    disabled={isUpdating}
                    className="text-amber-700 border-amber-200 hover:bg-amber-50"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    Needs info
                  </Button>
                  <Button
                    variant="clinical"
                    size="sm"
                    onClick={() => onReview(flag.id, "dismissed")}
                    disabled={isUpdating}
                    className="text-stone-500"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Dismiss
                  </Button>
                </div>
              )}

              {/* Review record */}
              {flag.review_status !== "unreviewed" && flag.reviewed_at && (
                <p className="text-xs text-muted-foreground">
                  Reviewed {formatRelative(flag.reviewed_at)}
                  {flag.review_note && (
                    <span className="block mt-0.5 italic">&ldquo;{flag.review_note}&rdquo;</span>
                  )}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
