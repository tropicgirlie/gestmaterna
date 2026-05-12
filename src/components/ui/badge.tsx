import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-sm border px-2 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground",
        outline: "text-foreground",
        // Risk severity badges
        critical:
          "border-red-200 bg-red-50 text-red-700",
        high:
          "border-orange-200 bg-orange-50 text-orange-700",
        moderate:
          "border-amber-200 bg-amber-50 text-amber-700",
        low:
          "border-green-200 bg-green-50 text-green-700",
        info:
          "border-blue-200 bg-blue-50 text-blue-700",
        // Status badges
        unreviewed:
          "border-stone-200 bg-stone-50 text-stone-600",
        confirmed:
          "border-emerald-200 bg-emerald-50 text-emerald-700",
        dismissed:
          "border-stone-300 bg-stone-100 text-stone-500",
        "needs-info":
          "border-amber-200 bg-amber-50 text-amber-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
