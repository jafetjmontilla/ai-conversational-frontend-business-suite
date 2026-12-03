"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { ArrowLeft, BookOpen, Lock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAllowed, useBusinessRole, getBusinessIdFromPathname } from "@/lib/hooks/useAllowed";
import {
  canAccessDocMeta,
  getDocLevel,
  listDocsForRole,
  type DocMeta,
} from "@/lib/docs";
import { DocsMarkdown } from "./DocsMarkdown";
import { cn } from "@/lib/utils";

function docsBasePath(businessId: string | null): string {
  return businessId ? `/${businessId}/docs` : "/docs";
}

export type DocsArticleContentProps = {
  doc: DocMeta;
  markdown: string;
};

export function DocsArticleContent({ doc, markdown }: DocsArticleContentProps) {
  const pathname = usePathname() || "";
  const params = useParams();
  const paramBusinessId = typeof params?.businessId === "string" ? params.businessId : null;
  const businessId = paramBusinessId ?? getBusinessIdFromPathname(pathname);
  const { getCurrentRole, loading: authLoading } = useAllowed();
  const { businessRole, loading: roleLoading } = useBusinessRole(businessId);
  const systemRole = getCurrentRole();
  const base = docsBasePath(businessId);
  const level = getDocLevel(doc.level);
  const allowed = canAccessDocMeta(doc, systemRole, businessRole);
  const toc = listDocsForRole(systemRole, businessRole);

  if (authLoading || roleLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-primary" />
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4 md:p-6">
        <Card>
          <CardHeader className="space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
              <Lock className="h-5 w-5 text-muted-foreground" />
            </div>
            <CardTitle>Sin acceso a esta guía</CardTitle>
            <CardDescription>
              «{doc.title}» pertenece al nivel <strong>{level.title}</strong>, por encima de tu nivel de
              entrada. Puedes abrir la documentación de tu nivel y los descendentes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="secondary">
              <Link href={base}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver al índice
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 p-4 md:grid-cols-[220px_minmax(0,1fr)] md:p-6">
      <aside className="hidden md:block">
        <div className="sticky top-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <BookOpen className="h-4 w-4" />
            En esta documentación
          </div>
          <nav className="flex flex-col gap-1 border-l pl-3">
            <Link
              href={base}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Índice
            </Link>
            {toc.map((item) => (
              <Link
                key={item.slug}
                href={`${base}/${item.slug}`}
                className={cn(
                  "text-sm hover:text-foreground",
                  item.slug === doc.slug ? "font-medium text-foreground" : "text-muted-foreground"
                )}
              >
                {item.title}
              </Link>
            ))}
          </nav>
        </div>
      </aside>

      <article className="min-w-0 space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="-ml-2">
            <Link href={base}>
              <ArrowLeft className="mr-1 h-4 w-4" />
              Índice
            </Link>
          </Button>
          <Badge variant="outline">
            {level.order}. {level.shortTitle}
          </Badge>
        </div>
        <DocsMarkdown markdown={markdown} />
      </article>
    </div>
  );
}
