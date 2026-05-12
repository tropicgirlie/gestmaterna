import { cn } from "@/lib/utils";

interface LoadingStateProps {
  message?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function LoadingState({
  message = "Loading…",
  className,
  size = "md",
}: LoadingStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center",
        size === "sm" && "py-6",
        size === "md" && "py-12",
        size === "lg" && "py-20",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <div
        className={cn(
          "rounded-full border-2 border-materna-border border-t-materna-rose animate-spin",
          size === "sm" && "h-5 w-5",
          size === "md" && "h-7 w-7",
          size === "lg" && "h-9 w-9"
        )}
        aria-hidden="true"
      />
      <p
        className={cn(
          "mt-3 text-muted-foreground",
          size === "sm" ? "text-xs" : "text-sm"
        )}
      >
        {message}
      </p>
    </div>
  );
}

// Skeleton line for use in list/card loading states
type SkeletonWidth = "full" | "3/4" | "2/3" | "1/2" | "1/3";

export function SkeletonLine({
  className,
  width = "full",
}: {
  className?: string;
  width?: SkeletonWidth;
}) {
  const widthClass: Record<SkeletonWidth, string> = {
    full: "w-full",
    "3/4": "w-3/4",
    "2/3": "w-2/3",
    "1/2": "w-1/2",
    "1/3": "w-1/3",
  };
  const wClass = widthClass[width];

  return (
    <div
      className={cn(
        "h-3 rounded-sm bg-materna-surface animate-pulse",
        wClass,
        className
      )}
      aria-hidden="true"
    />
  );
}

export function CaseCardSkeleton() {
  return (
    <div className="rounded-sm border border-materna-border p-4 space-y-3 bg-card">
      <div className="flex items-center justify-between">
        <SkeletonLine width="1/3" />
        <SkeletonLine width="1/3" />
      </div>
      <SkeletonLine width="2/3" />
      <SkeletonLine width="1/2" />
    </div>
  );
}
