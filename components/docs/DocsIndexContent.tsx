"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { BookOpen } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAllowed, useBusinessRole, getBusinessIdFromPathname } from "@/lib/hooks/useAllowed";
import { usePathname } from "next/navigation";
import { groupDocsByLevel, listDocsForRole } from "@/lib/docs";
import { getEntryLevel } from "@/lib/docs/access";
import { DOC_LEVELS } from "@/lib/docs/levels";

function docsBasePath(businessId: string | null): string {
  return businessId ? `/${businessId}/docs` : "/docs";
}

export function DocsIndexContent() {
  const pathname = usePathname() || "";
  const params = useParams();
  const paramBusinessId = typeof params?.businessId === "string" ? params.businessId : null;
  const businessId = paramBusinessId ?? getBusinessIdFromPathname(pathname);
  const { getCurrentRole, loading: authLoading } = useAllowed();
  const { businessRole, loading: roleLoading } = useBusinessRole(businessId);
  const systemRole = getCurrentRole();
  const base = docsBasePath(businessId);

  if (authLoading || roleLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-primary" />
      </div>
    );
  }

  const visible = listDocsForRole(systemRole, businessRole);
  const groups = groupDocsByLevel(visible);
  const entry = getEntryLevel(systemRole, businessRole);
  const entryLabel =
    Number.isFinite(entry) && entry <= DOC_LEVELS.length
      ? DOC_LEVELS.find((l) => l.order === entry)?.title ?? `Nivel ${entry}`
      : "Sin acceso";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 p-4 md:p-6">
      <header className="space-y-3">
        <div className="flex items-center gap-2 text-muted-foreground">
          <BookOpen className="h-5 w-5" />
          <span className="text-sm font-medium uppercase tracking-wide">Docs técnicas</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">Arquitectura y niveles de gestión</h1>
        <p className="max-w-2xl text-muted-foreground">
          Solo en desarrollo. Para uso de la interfaz, ve a <strong>Ayuda</strong>. Cada rol ve su
          nivel de entrada y los descendentes. Tu acceso actual empieza en{" "}
          <Badge variant="secondary">{entryLabel}</Badge>
          {systemRole ? (
            <>
              {" "}
              · rol sistema <code className="text-xs">{systemRole}</code>
            </>
          ) : null}
          {businessRole ? (
            <>
              {" "}
              · rol negocio <code className="text-xs">{businessRole}</code>
            </>
          ) : null}
          .
        </p>
      </header>

      {groups.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Sin documentación visible</CardTitle>
            <CardDescription>
              No hay un rol Suite con nivel de entrada reconocido. Si crees que es un error, contacta a un
              administrador de plataforma.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-8">
          {groups.map(({ level, docs }) => (
            <section key={level.id} className="space-y-3">
              <div className="flex flex-wrap items-baseline gap-2">
                <Badge variant="outline">{level.order}</Badge>
                <h2 className="text-xl font-semibold">{level.title}</h2>
                <p className="w-full text-sm text-muted-foreground md:w-auto md:flex-1">
                  {level.description}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {docs.map((doc) => (
                  <Link key={doc.slug} href={`${base}/${doc.slug}`} className="group block">
                    <Card className="h-full transition-colors group-hover:border-primary/40">
                      <CardHeader className="space-y-1">
                        <CardTitle className="text-base group-hover:text-primary">{doc.title}</CardTitle>
                        <CardDescription>{doc.summary}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <span className="text-xs text-muted-foreground">Abrir guía →</span>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
