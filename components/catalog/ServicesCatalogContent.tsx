"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { InputSearch } from "@/components/InputSearch";
import { fetchApiV1, queries } from "@/lib/Fetching";
import type { Business, Service } from "@/lib/interfases";
import { toast } from "sonner";
import { Briefcase, Plus, Settings2, Trash2 } from "lucide-react";
import { useBusinessPermissions, useBusinessRole } from "@/lib/hooks/useAllowed";
import { InventoryModeBadge } from "@/components/offerings/InventoryModeBadge";
import { getServiceInventoryMode } from "@/lib/offerings/inventoryModeLabels";
import { ConfirmDeleteDialog } from "@/components/ConfirmDeleteDialog";
import { OfferingArchivedSection, offeringDeleteToast } from "@/components/offerings/OfferingArchivedSection";
import { OfferingsEmptyState } from "@/components/offerings/OfferingsEmptyState";
import { OfferingsListSkeleton } from "@/components/offerings/OfferingsListSkeleton";
import {
  OfferingsWorkspace,
  OfferingsWorkspaceBody,
  OfferingsWorkspaceHeader,
  OfferingsWorkspaceToolbar,
} from "@/components/offerings/OfferingsWorkspace";

export function ServicesCatalogContent() {
  const params = useParams();
  const router = useRouter();
  const businessId = params?.businessId as string;
  const { businessRole } = useBusinessRole(businessId);
  const { canEditCurrentBusiness, canViewCurrentBusiness } = useBusinessPermissions(businessRole);

  const [business, setBusiness] = useState<Business | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [archivedServices, setArchivedServices] = useState<Service[]>([]);
  const [archivedOptions, setArchivedOptions] = useState<
    { _id: string; serviceName: string; name: string }[]
  >([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const businessIdDoc = business?._id;
  const canEdit = !!canEditCurrentBusiness?.();

  useEffect(() => {
    if (!businessId) return;
    let cancelled = false;
    (async () => {
      try {
        let b = (await fetchApiV1({
          query: queries.getBusiness,
          type: "json",
          variables: { id: businessId },
        })) as Business | null;
        if (!b && businessId) {
          b = (await fetchApiV1({
            query: queries.getBusiness,
            type: "json",
            variables: { businessId },
          })) as Business | null;
        }
        if (!cancelled) setBusiness(b || null);
      } catch {
        if (!cancelled) toast.error("Error al cargar el negocio");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [businessId]);

  useEffect(() => {
    if (!businessIdDoc) {
      setServices([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.all([
      fetchApiV1({
        query: queries.getServices,
        type: "json",
        variables: { id: businessIdDoc, includeInactive: false },
      }),
      fetchApiV1({
        query: queries.getArchivedServices,
        type: "json",
        variables: { id: businessIdDoc },
      }),
      fetchApiV1({
        query: queries.getArchivedServiceOptions,
        type: "json",
        variables: { id: businessIdDoc },
      }),
    ])
      .then(([activeRes, archivedRes, archivedOptsRes]) => {
        if (!cancelled) {
          setServices(Array.isArray(activeRes) ? activeRes : []);
          setArchivedServices(Array.isArray(archivedRes) ? archivedRes : []);
          setArchivedOptions(Array.isArray(archivedOptsRes) ? archivedOptsRes : []);
        }
      })
      .catch(() => {
        if (!cancelled) toast.error("Error al cargar servicios");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [businessIdDoc]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.description && s.description.toLowerCase().includes(q)) ||
        s.options?.some((o) => o.name.toLowerCase().includes(q))
    );
  }, [services, query]);

  const reloadCatalog = async () => {
    if (!businessIdDoc) return;
    const [activeRes, archivedRes, archivedOptsRes] = await Promise.all([
      fetchApiV1({
        query: queries.getServices,
        type: "json",
        variables: { id: businessIdDoc, includeInactive: false },
      }),
      fetchApiV1({
        query: queries.getArchivedServices,
        type: "json",
        variables: { id: businessIdDoc },
      }),
      fetchApiV1({
        query: queries.getArchivedServiceOptions,
        type: "json",
        variables: { id: businessIdDoc },
      }),
    ]);
    setServices(Array.isArray(activeRes) ? activeRes : []);
    setArchivedServices(Array.isArray(archivedRes) ? archivedRes : []);
    setArchivedOptions(Array.isArray(archivedOptsRes) ? archivedOptsRes : []);
  };

  const handleConfirmDelete = async () => {
    if (!businessIdDoc || !deleteTarget) return;
    setDeleting(true);
    try {
      const result = (await fetchApiV1({
        query: queries.deleteService,
        type: "json",
        variables: { id: businessIdDoc, _id: deleteTarget._id },
      })) as { mode: "HARD" | "SOFT"; referenceCount: number };
      setServices((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      offeringDeleteToast(`Servicio «${deleteTarget.name}»`, result, toast);
      await reloadCatalog();
      setDeleteTarget(null);
    } catch (e: unknown) {
      toast.error((e as { message?: string })?.message || "Error al eliminar");
    } finally {
      setDeleting(false);
    }
  };

  const handleRestoreService = async (serviceId: string, name: string) => {
    if (!businessIdDoc) return;
    setRestoring(true);
    try {
      const result = (await fetchApiV1({
        query: queries.restoreService,
        type: "json",
        variables: { id: businessIdDoc, _id: serviceId },
      })) as { optionsRestored: number };
      await reloadCatalog();
      toast.success(
        result.optionsRestored > 0
          ? `Servicio «${name}» restaurado con ${result.optionsRestored} opción(es)`
          : `Servicio «${name}» restaurado`
      );
    } catch (e: unknown) {
      toast.error((e as { message?: string })?.message || "Error al restaurar");
    } finally {
      setRestoring(false);
    }
  };

  const handleRestoreOption = async (optionId: string, name: string) => {
    if (!businessIdDoc) return;
    setRestoring(true);
    try {
      await fetchApiV1({
        query: queries.restoreServiceOption,
        type: "json",
        variables: { id: businessIdDoc, _id: optionId },
      });
      await reloadCatalog();
      toast.success(`Opción «${name}» restaurada`);
    } catch (e: unknown) {
      toast.error((e as { message?: string })?.message || "Error al restaurar");
    } finally {
      setRestoring(false);
    }
  };

  if (!businessId) return null;
  if (!canViewCurrentBusiness?.()) {
    return (
      <div className="rounded-xl border bg-card p-6">
        <p className="text-muted-foreground">No tienes permiso para ver los servicios de este negocio.</p>
        <Button variant="outline" className="mt-4" onClick={() => router.push("/businesses")}>
          Volver
        </Button>
      </div>
    );
  }

  const newServiceButton = canEdit ? (
    <Button asChild size="sm" disabled={!businessIdDoc || loading}>
      <Link href={`/${businessId}/offerings/services/nuevo`}>
        <Plus className="mr-1.5 h-4 w-4" />
        Nuevo servicio
      </Link>
    </Button>
  ) : null;

  return (
    <>
      <OfferingsWorkspace>
        <OfferingsWorkspaceHeader
          icon={Briefcase}
          title="Servicios"
          description="Ofertas independientes del stock de productos. Cada servicio puede tener opciones con precio."
          actions={newServiceButton}
        />
        <OfferingsWorkspaceToolbar
          meta={
            !loading && services.length > 0 ? (
              <Badge variant="secondary" className="font-normal tabular-nums">
                {query.trim()
                  ? `${filtered.length} de ${services.length}`
                  : `${services.length} servicio${services.length === 1 ? "" : "s"}`}
              </Badge>
            ) : null
          }
        >
          <InputSearch
            placeholder="Buscar por nombre, descripción u opción…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full max-w-md"
          />
        </OfferingsWorkspaceToolbar>

        <OfferingsWorkspaceBody>
          {loading ? (
            <OfferingsListSkeleton />
          ) : filtered.length === 0 ? (
            <OfferingsEmptyState
              icon={Briefcase}
              title={query.trim() ? "Sin resultados" : "Aún no hay servicios"}
              description={
                query.trim()
                  ? "Prueba con otro nombre o descripción."
                  : canEdit
                    ? "Agrega un servicio para venderlo con opciones y precios propios."
                    : "Cuando haya servicios en el catálogo, aparecerán aquí."
              }
              action={
                !query.trim() && canEdit ? (
                  <Button asChild size="sm" disabled={!businessIdDoc}>
                    <Link href={`/${businessId}/offerings/services/nuevo`}>
                      <Plus className="mr-1.5 h-4 w-4" />
                      Crear servicio
                    </Link>
                  </Button>
                ) : null
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="min-w-[200px] pl-5">Servicio</TableHead>
                    <TableHead className="min-w-[110px]">Inventario</TableHead>
                    <TableHead className="min-w-[80px]">Opciones</TableHead>
                    <TableHead className="min-w-[100px] pr-4 text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((service) => {
                    const mode = getServiceInventoryMode(service);
                    return (
                      <TableRow key={service._id} className="group hover:bg-muted/40">
                        <TableCell className="pl-5">
                          <div className="flex items-start gap-3">
                            <div className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground sm:flex">
                              <Briefcase className="h-3.5 w-3.5" aria-hidden />
                            </div>
                            <div className="min-w-0">
                              <Link
                                href={`/${businessId}/offerings/services/${service._id}`}
                                className="font-medium text-foreground hover:text-primary hover:underline"
                              >
                                {service.name}
                              </Link>
                              {service.description ? (
                                <p className="mt-0.5 max-w-[240px] truncate text-xs text-muted-foreground">
                                  {service.description}
                                </p>
                              ) : null}
                              <div className="mt-1 flex flex-wrap gap-1">
                                {!service.status ? (
                                  <Badge variant="outline" className="text-[10px] font-normal text-amber-700 dark:text-amber-400">
                                    Inactivo
                                  </Badge>
                                ) : null}
                                {service.is_available === false ? (
                                  <Badge variant="secondary" className="text-[10px] font-normal">
                                    No disponible
                                  </Badge>
                                ) : null}
                                {service.cost_review_pending ? (
                                  <Badge className="border-transparent bg-amber-100 text-[10px] font-normal text-amber-900 hover:bg-amber-100 dark:bg-amber-900/40 dark:text-amber-200">
                                    Revisar precios
                                  </Badge>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <InventoryModeBadge mode={mode} />
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-normal tabular-nums">
                            {service.options?.length ?? 0}
                          </Badge>
                        </TableCell>
                        <TableCell className="pr-4">
                          <div className="flex justify-end gap-1">
                            <Button asChild size="sm" variant="outline" className="h-8 w-8 p-0">
                              <Link
                                href={`/${businessId}/offerings/services/${service._id}`}
                                aria-label={`Editar ${service.name}`}
                              >
                                <Settings2 className="h-3.5 w-3.5" />
                              </Link>
                            </Button>
                            {canEdit ? (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                onClick={() => setDeleteTarget(service)}
                                disabled={deleting || restoring}
                                aria-label={`Eliminar ${service.name}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            ) : null}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          <div className="px-4 pb-5 sm:px-5">
            <OfferingArchivedSection
              canEdit={canEdit}
              restoring={restoring}
              groups={archivedServices.map((s) => ({
                id: s._id,
                title: s.name,
                values: (s.options ?? []).map((o) => o.name),
                onRestore: () => void handleRestoreService(s._id, s.name),
              }))}
              items={archivedOptions.map((o) => ({
                id: o._id,
                title: o.name,
                subtitle: o.serviceName,
                onRestore: () => void handleRestoreOption(o._id, o.name),
              }))}
            />
          </div>
        </OfferingsWorkspaceBody>
      </OfferingsWorkspace>

      <ConfirmDeleteDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
        onConfirm={() => void handleConfirmDelete()}
        loading={deleting}
        title={`Eliminar servicio «${deleteTarget?.name ?? ""}»`}
        description={
          <>
            Si no está en uso en facturas, se eliminará permanentemente con sus opciones. Si hay ventas
            registradas, se archivará y dejará de aparecer en el catálogo activo.
          </>
        }
      />
    </>
  );
}
