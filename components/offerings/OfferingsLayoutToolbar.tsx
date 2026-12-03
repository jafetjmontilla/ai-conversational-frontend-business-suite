"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useBusinessApps } from "@/lib/hooks/useBusinessApps";
import { useBusinessPermissions, useBusinessRole } from "@/lib/hooks/useAllowed";
import { OfferingsImportWizard } from "@/components/offerings/OfferingsImportWizard";
import { Sparkles } from "lucide-react";

type OfferingsLayoutToolbarProps = {
  businessId: string;
};

export function OfferingsLayoutToolbar({ businessId }: OfferingsLayoutToolbarProps) {
  const { businessRole } = useBusinessRole(businessId);
  const { canEditCurrentBusiness } = useBusinessPermissions(businessRole);
  const { businessIdDoc } = useBusinessApps(businessId);
  const [wizardOpen, setWizardOpen] = useState(false);

  if (!canEditCurrentBusiness?.()) return null;

  return (
    <>
      <Button
        size="sm"
        variant="outline"
        className="h-8 gap-1.5 border-dashed bg-background/60 hover:bg-background"
        onClick={() => setWizardOpen(true)}
      >
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        <span className="hidden sm:inline">Importar con IA</span>
        <span className="sm:hidden">IA</span>
      </Button>
      <OfferingsImportWizard
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        businessId={businessId}
        businessIdDoc={businessIdDoc}
      />
    </>
  );
}
