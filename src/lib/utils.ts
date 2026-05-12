import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, format, parseISO } from "date-fns";
import type { FlagSeverity, CasePriority } from "@/types/database";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─────────────────────────────────────────────────────────────
// Date formatting
// ─────────────────────────────────────────────────────────────

export function formatRelative(dateString: string): string {
  try {
    return formatDistanceToNow(parseISO(dateString), { addSuffix: true });
  } catch {
    return dateString;
  }
}

export function formatDate(dateString: string, fmt = "d MMM yyyy"): string {
  try {
    return format(parseISO(dateString), fmt);
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string): string {
  return formatDate(dateString, "d MMM yyyy, HH:mm");
}

// ─────────────────────────────────────────────────────────────
// Severity helpers
// ─────────────────────────────────────────────────────────────

export const SEVERITY_ORDER: Record<FlagSeverity, number> = {
  critical: 5,
  high: 4,
  moderate: 3,
  low: 2,
  info: 1,
};

export const SEVERITY_LABELS: Record<FlagSeverity, string> = {
  critical: "Critical",
  high: "High",
  moderate: "Moderate",
  low: "Low",
  info: "Info",
};

export const SEVERITY_COLORS: Record<FlagSeverity, string> = {
  critical: "text-red-700 bg-red-50 border-red-200",
  high: "text-orange-700 bg-orange-50 border-orange-200",
  moderate: "text-amber-700 bg-amber-50 border-amber-200",
  low: "text-green-700 bg-green-50 border-green-200",
  info: "text-blue-700 bg-blue-50 border-blue-200",
};

export const SEVERITY_DOT_COLORS: Record<FlagSeverity, string> = {
  critical: "bg-red-600",
  high: "bg-orange-500",
  moderate: "bg-amber-500",
  low: "bg-green-500",
  info: "bg-blue-500",
};

export const PRIORITY_COLORS: Record<CasePriority, string> = {
  critical: "text-red-700 bg-red-50 border-red-200",
  urgent: "text-orange-700 bg-orange-50 border-orange-200",
  elevated: "text-amber-700 bg-amber-50 border-amber-200",
  routine: "text-stone-600 bg-stone-50 border-stone-200",
};

// ─────────────────────────────────────────────────────────────
// Risk type labels
// ─────────────────────────────────────────────────────────────

export const RISK_TYPE_LABELS: Record<string, string> = {
  "hypertension-risk": "Hypertension Risk",
  "possible-preeclampsia-signal": "Possible Preeclampsia Signal",
  "infection-signal": "Infection Signal",
  "hemorrhage-concern": "Haemorrhage Concern",
  "medication-caution": "Medication Caution",
  "breastfeeding-medication-check": "Breastfeeding Medication Check",
  "followup-gap": "Follow-up Gap",
  "urgent-review-recommended": "Urgent Review Recommended",
};

// ─────────────────────────────────────────────────────────────
// Stage labels
// ─────────────────────────────────────────────────────────────

export const STAGE_LABELS: Record<string, string> = {
  antepartum: "Antepartum",
  intrapartum: "Intrapartum",
  postpartum_early: "Postpartum (Early)",
  postpartum_late: "Postpartum (Late)",
  other: "Other",
};

// ─────────────────────────────────────────────────────────────
// Confidence label helpers
// Deliberately conservative — we don't express high confidence lightly
// ─────────────────────────────────────────────────────────────

export function confidenceLabel(score: number | null): string {
  if (score === null) return "Not assessed";
  if (score >= 0.9) return "High signal confidence";
  if (score >= 0.75) return "Moderate signal confidence";
  if (score >= 0.5) return "Low signal confidence";
  return "Uncertain signal";
}

export function confidenceColor(score: number | null): string {
  if (score === null) return "text-muted-foreground";
  if (score >= 0.9) return "text-stone-700";
  if (score >= 0.75) return "text-stone-600";
  return "text-stone-500";
}

// ─────────────────────────────────────────────────────────────
// General utilities
// ─────────────────────────────────────────────────────────────

export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen - 1) + "…";
}

export function initials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

export function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `CASE-${year}-${rand}`;
}

export function sortFlagsBySeverity<T extends { severity: FlagSeverity }>(
  flags: T[]
): T[] {
  return [...flags].sort(
    (a, b) => SEVERITY_ORDER[b.severity] - SEVERITY_ORDER[a.severity]
  );
}
