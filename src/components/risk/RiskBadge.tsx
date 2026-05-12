import { cn, SEVERITY_COLORS, SEVERITY_LABELS, SEVERITY_DOT_COLORS } from "@/lib/utils";
import type { FlagSeverity } from "@/types/database";

interface RiskBadgeProps {
  severity: FlagSeverity;
  className?: string;
  showDot?: boolean;
  children?: React.ReactNode;
}

export function RiskBadge({ severity, className, showDot = true, children }: RiskBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-medium",
        SEVERITY_COLORS[severity],
        className
      )}
    >
      {showDot && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full shrink-0", SEVERITY_DOT_COLORS[severity])}
          aria-hidden="true"
        />
      )}
      {children ?? SEVERITY_LABELS[severity]}
    </span>
  );
}
