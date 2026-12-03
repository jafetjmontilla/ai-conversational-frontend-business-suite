"use client";

import { useParams } from "next/navigation";
import {
  Briefcase,
  Layers,
  Package,
  SlidersHorizontal,
  Tag,
} from "lucide-react";
import {
  SectionTabLayout,
  SectionTabLink,
  SectionTabNav,
} from "@/components/layouts/SectionTabLayout";
import { OfferingsLayoutToolbar } from "@/components/offerings/OfferingsLayoutToolbar";
import { cn } from "@/lib/utils";

const OFFERINGS_TABS = [
  { id: "products", label: "Productos", icon: Package },
  { id: "services", label: "Servicios", icon: Briefcase },
  { id: "categories", label: "Categorías", icon: Tag },
  { id: "attributes", label: "Atributos", icon: Layers },
  { id: "modifiers", label: "Modificadores", icon: SlidersHorizontal },
] as const;

export default function OfferingsLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const businessId = params?.businessId as string;
  const base = `/${businessId}/offerings`;

  return (
    <SectionTabLayout
      base={base}
      variant="line"
      nav={
        <div className="flex flex-col gap-2 border-b border-border pb-0 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <SectionTabNav
            variant="line"
            className="min-w-0 flex-1 border-b-0"
          >
            {OFFERINGS_TABS.map(({ id, label, icon: Icon }) => (
              <SectionTabLink key={id} href={`${base}/${id}`} className="gap-1.5">
                <Icon className="hidden h-3.5 w-3.5 sm:inline" aria-hidden />
                {label}
              </SectionTabLink>
            ))}
          </SectionTabNav>
          <div className="shrink-0 px-1 pb-2 sm:px-0">
            <OfferingsLayoutToolbar businessId={businessId} />
          </div>
        </div>
      }
    >
      <div className={cn("h-full overflow-y-auto pt-3")}>{children}</div>
    </SectionTabLayout>
  );
}
