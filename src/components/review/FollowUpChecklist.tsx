"use client";

import { useState } from "react";
import { CheckSquare, Square, Clock, AlertCircle } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import type { FollowUpTask, TaskUrgency } from "@/types/database";

const URGENCY_LABELS: Record<TaskUrgency, { label: string; color: string }> = {
  routine: { label: "Routine", color: "text-stone-500" },
  within_24h: { label: "Within 24h", color: "text-orange-600" },
  within_48h: { label: "Within 48h", color: "text-amber-600" },
  within_1_week: { label: "Within 1 week", color: "text-blue-600" },
  before_discharge: { label: "Before discharge", color: "text-red-600" },
};

interface FollowUpChecklistProps {
  tasks: FollowUpTask[];
  onComplete?: (taskId: string) => Promise<void>;
  className?: string;
}

export function FollowUpChecklist({ tasks, onComplete, className }: FollowUpChecklistProps) {
  const [completingId, setCompletingId] = useState<string | null>(null);

  const pending = tasks.filter((t) => t.status === "pending" || t.status === "in_progress");
  const completed = tasks.filter((t) => t.status === "completed");

  const handleComplete = async (taskId: string) => {
    if (!onComplete) return;
    setCompletingId(taskId);
    await onComplete(taskId);
    setCompletingId(null);
  };

  if (tasks.length === 0) {
    return (
      <div className={cn("py-6 text-center", className)}>
        <p className="text-sm text-muted-foreground">No follow-up tasks recorded.</p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {pending.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            Pending ({pending.length})
          </h3>
          <ul className="space-y-1.5">
            {pending.map((task) => {
              const urgency = URGENCY_LABELS[task.urgency];
              const isOverdue =
                task.due_date && new Date(task.due_date) < new Date();

              return (
                <li
                  key={task.id}
                  className="flex gap-3 items-start p-3 rounded-sm border border-materna-border bg-card hover:bg-materna-surface/30 transition-colors"
                >
                  <button
                    onClick={() => handleComplete(task.id)}
                    disabled={!onComplete || completingId === task.id}
                    className="mt-0.5 shrink-0 text-muted-foreground hover:text-emerald-600 transition-colors disabled:opacity-50"
                    aria-label={`Mark "${task.title}" as complete`}
                  >
                    <Square className="h-4 w-4" />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 justify-between">
                      <p className="text-sm font-medium leading-snug">{task.title}</p>
                      <span className={cn("text-xs font-medium shrink-0", urgency.color)}>
                        {urgency.label}
                      </span>
                    </div>
                    {task.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                        {task.description}
                      </p>
                    )}
                    <div className="flex items-center gap-3 mt-1.5">
                      {task.due_date && (
                        <span
                          className={cn(
                            "flex items-center gap-1 text-xs",
                            isOverdue ? "text-red-600" : "text-muted-foreground"
                          )}
                        >
                          {isOverdue && <AlertCircle className="h-3 w-3" />}
                          <Clock className="h-3 w-3" />
                          Due {formatDate(task.due_date)}
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {completed.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            Completed ({completed.length})
          </h3>
          <ul className="space-y-1.5">
            {completed.map((task) => (
              <li
                key={task.id}
                className="flex gap-3 items-start p-3 rounded-sm border border-stone-200 bg-stone-50 opacity-70"
              >
                <CheckSquare className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium line-through text-muted-foreground">
                    {task.title}
                  </p>
                  {task.completed_at && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Completed {formatDate(task.completed_at)}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
