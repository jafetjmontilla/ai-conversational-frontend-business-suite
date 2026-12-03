"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Lock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { isDeveloperDocsEnabled } from "@/lib/docs/env";

/** En producción oculta las docs técnicas y remite a la ayuda de usuario. */
export function DevDocsGate({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const businessId = typeof params?.businessId === "string" ? params.businessId : null;
  const helpHref = businessId ? `/${businessId}/help` : "/help";

  if (!isDeveloperDocsEnabled()) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4 md:p-6">
        <Card>
          <CardHeader className="space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
              <Lock className="h-5 w-5 text-muted-foreground" />
            </div>
            <CardTitle>Documentación técnica no disponible</CardTitle>
            <CardDescription>
              Las guías de arquitectura y niveles de gestión solo están disponibles cuando la Suite
              corre en modo desarrollo. Para aprender a usar la interfaz, abre la Ayuda.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href={helpHref}>Ir a Ayuda</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
