"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type OfferingsEmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  compact?: boolean;
};

export function OfferingsEmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  compact = false,
}: OfferingsEmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "px-4 py-10" : "px-6 py-16",
        className
      )}
    >
      <div
        className={cn(
          "mb-4 flex items-center justify-center rounded-2xl bg-muted/70 text-muted-foreground ring-1 ring-border/60",
          compact ? "h-12 w-12" : "h-14 w-14"
        )}
      >
        <Icon className={compact ? "h-5 w-5" : "h-6 w-6"} aria-hidden />
      </div>
      <p className={cn("font-medium text-foreground", compact ? "text-sm" : "text-base")}>{title}</p>
      {description ? (
        <p className={cn("mt-1.5 max-w-sm text-muted-foreground", compact ? "text-xs" : "text-sm")}>
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
