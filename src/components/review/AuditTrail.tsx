import { formatDateTime } from "@/lib/utils";
import type { AuditEvent } from "@/types/database";

const EVENT_LABELS: Record<string, string> = {
  "case.created": "Case created",
  "note.submitted": "Note submitted for review",
  "ai.extraction_started": "AI extraction started",
  "ai.extraction_complete": "AI extraction complete",
  "ai.analysis_complete": "Risk analysis complete",
  "flag.reviewed": "Risk flag reviewed",
  "flag.confirmed": "Risk flag confirmed",
  "flag.dismissed": "Risk flag dismissed",
  "task.completed": "Follow-up task completed",
  "review.submitted": "Clinician review submitted",
  "case.status_changed": "Case status updated",
};

interface AuditTrailProps {
  events: AuditEvent[];
  className?: string;
}

export function AuditTrail({ events, className }: AuditTrailProps) {
  if (events.length === 0) {
    return (
      <div className="py-6 text-center">
        <p className="text-sm text-muted-foreground">No audit events recorded.</p>
      </div>
    );
  }

  return (
    <ol className={className} aria-label="Audit trail">
      {events.map((event, i) => (
        <li key={event.id} className="relative flex gap-4 pb-4 last:pb-0">
          {/* Connector line */}
          {i < events.length - 1 && (
            <div
              className="absolute left-3 top-6 bottom-0 w-px bg-materna-border"
              aria-hidden="true"
            />
          )}

          {/* Dot */}
          <div className="h-6 w-6 rounded-full bg-materna-surface border border-materna-border flex items-center justify-center shrink-0 mt-0.5 z-10">
            <div className="h-2 w-2 rounded-full bg-materna-rose/60" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0 pt-0.5">
            <p className="text-sm font-medium">
              {EVENT_LABELS[event.event_type] ?? event.event_type}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {formatDateTime(event.created_at)}
              {event.actor_role && (
                <span className="ml-2 opacity-70">· {event.actor_role}</span>
              )}
            </p>
            {Object.keys(event.payload ?? {}).length > 0 && (
              <details className="mt-1.5">
                <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
                  View details
                </summary>
                <pre className="mt-1.5 text-xs bg-muted rounded-sm p-2 overflow-x-auto text-muted-foreground">
                  {JSON.stringify(event.payload, null, 2)}
                </pre>
              </details>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
