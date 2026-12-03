"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type OfferingsListSkeletonProps = {
  rows?: number;
  className?: string;
};

export function OfferingsListSkeleton({ rows = 6, className }: OfferingsListSkeletonProps) {
  return (
    <div className={cn("space-y-2 p-4 sm:p-5", className)} aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 rounded-lg border border-transparent px-3 py-3"
        >
          <Skeleton className="h-9 w-9 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3.5 w-[45%]" />
            <Skeleton className="h-3 w-[70%]" />
          </div>
          <Skeleton className="hidden h-5 w-16 shrink-0 rounded-full sm:block" />
          <Skeleton className="hidden h-5 w-14 shrink-0 md:block" />
        </div>
      ))}
    </div>
  );
}
