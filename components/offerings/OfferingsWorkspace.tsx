"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type OfferingsWorkspaceProps = {
  children: ReactNode;
  sidePanel?: ReactNode;
  className?: string;
};

/** Master-detail shell for offerings tabs (list + optional right panel). */
export function OfferingsWorkspace({ children, sidePanel, className }: OfferingsWorkspaceProps) {
  return (
    <div className={cn("flex h-full min-w-0 w-full gap-3 md:gap-4", className)}>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-xl border bg-card">
        {children}
      </div>
      {sidePanel ? (
        <aside className="hidden min-h-0 w-full max-w-[min(36vw,420px)] shrink-0 overflow-hidden rounded-xl border bg-card md:flex md:flex-col">
          {sidePanel}
        </aside>
      ) : null}
    </div>
  );
}

type OfferingsWorkspaceHeaderProps = {
  icon: LucideIcon;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
};

export function OfferingsWorkspaceHeader({
  icon: Icon,
  title,
  description,
  actions,
  className,
}: OfferingsWorkspaceHeaderProps) {
  return (
    <header
      className={cn(
        "flex shrink-0 flex-col gap-3 border-b bg-muted/20 px-4 py-3.5 sm:flex-row sm:items-start sm:justify-between sm:px-5",
        className
      )}
    >
      <div className="min-w-0 flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-4.5 w-4.5 h-[18px] w-[18px]" aria-hidden />
        </div>
        <div className="min-w-0 space-y-0.5">
          <h2 className="truncate text-base font-semibold tracking-tight text-foreground sm:text-lg">
            {title}
          </h2>
          {description ? (
            <p className="text-sm text-muted-foreground leading-snug">{description}</p>
          ) : null}
        </div>
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

type OfferingsWorkspaceToolbarProps = {
  children: ReactNode;
  meta?: ReactNode;
  className?: string;
};

export function OfferingsWorkspaceToolbar({
  children,
  meta,
  className,
}: OfferingsWorkspaceToolbarProps) {
  return (
    <div
      className={cn(
        "flex shrink-0 flex-col gap-2 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5",
        className
      )}
    >
      <div className="min-w-0 flex-1">{children}</div>
      {meta ? <div className="shrink-0 text-xs text-muted-foreground sm:text-sm">{meta}</div> : null}
    </div>
  );
}

type OfferingsWorkspaceBodyProps = {
  children: ReactNode;
  className?: string;
};

export function OfferingsWorkspaceBody({ children, className }: OfferingsWorkspaceBodyProps) {
  return (
    <div className={cn("min-h-0 flex-1 overflow-x-hidden overflow-y-auto", className)}>
      {children}
    </div>
  );
}

type OfferingsSidePanelEmptyProps = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export function OfferingsSidePanelEmpty({
  icon: Icon,
  title,
  description,
}: OfferingsSidePanelEmptyProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-5 w-5" aria-hidden />
      </div>
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="mt-1.5 max-w-[240px] text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
