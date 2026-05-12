import { Activity, FlaskConical, Pill, FileText, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EvidenceSource } from "@/types/database";

const EVIDENCE_ICONS = {
  vital: Activity,
  lab: FlaskConical,
  medication: Pill,
  note_excerpt: FileText,
  history: Clock,
};

const EVIDENCE_COLORS = {
  vital: "text-blue-600 bg-blue-50 border-blue-100",
  lab: "text-purple-600 bg-purple-50 border-purple-100",
  medication: "text-amber-600 bg-amber-50 border-amber-100",
  note_excerpt: "text-stone-600 bg-stone-50 border-stone-200",
  history: "text-teal-600 bg-teal-50 border-teal-100",
};

interface EvidenceReferenceProps {
  source: EvidenceSource;
  className?: string;
}

export function EvidenceReference({ source, className }: EvidenceReferenceProps) {
  const Icon = EVIDENCE_ICONS[source.type] ?? FileText;
  const colorClass = EVIDENCE_COLORS[source.type] ?? EVIDENCE_COLORS.note_excerpt;

  return (
    <div
      className={cn(
        "flex gap-2.5 items-start p-2.5 rounded-sm border text-sm",
        colorClass,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        <span className="font-medium text-xs block mb-0.5 opacity-80">
          {source.label}
        </span>
        <span className="text-xs leading-relaxed">
          {source.type === "note_excerpt" ? (
            <q className="not-italic">{source.text}</q>
          ) : (
            source.text
          )}
        </span>
      </div>
    </div>
  );
}
