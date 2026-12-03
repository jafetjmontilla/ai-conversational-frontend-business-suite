"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fetchApiV1, queries } from "@/lib/Fetching";
import type { ModifierGroup } from "@/lib/interfases";
import { toast } from "sonner";
import { Plus, Pencil, SlidersHorizontal, Trash2 } from "lucide-react";
import { useBusinessPermissions, useBusinessRole } from "@/lib/hooks/useAllowed";
import { useBusinessApps } from "@/lib/hooks/useBusinessApps";
import { ConfirmDeleteDialog } from "@/components/ConfirmDeleteDialog";
import { OfferingArchivedSection, offeringDeleteToast } from "@/components/offerings/OfferingArchivedSection";
import type { ModifierCatalogItem } from "@/lib/interfases";
import { OfferingsEmptyState } from "@/components/offerings/OfferingsEmptyState";
import { OfferingsListSkeleton } from "@/components/offerings/OfferingsListSkeleton";
import {
  OfferingsWorkspace,
  OfferingsWorkspaceBody,
  OfferingsWorkspaceHeader,
} from "@/components/offerings/OfferingsWorkspace";

export default function ModifiersListPage() {
  const params = useParams();
  const router = useRouter();
  const businessId = params?.businessId as string;
  const { businessRole } = useBusinessRole(businessId);
  const { canEditCurrentBusiness } = useBusinessPermissions(businessRole);
  const canEdit = canEditCurrentBusiness();
  const { businessIdDoc } = useBusinessApps(businessId);

  const [groups, setGroups] = useState<ModifierGroup[]>([]);
  const [archivedGroups, setArchivedGroups] = useState<ModifierGroup[]>([]);
  const [archivedItems, setArchivedItems] = useState<ModifierCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ModifierGroup | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const load = async () => {
    if (!businessIdDoc) return;
    setLoading(true);
    try {
      const [res, archivedRes, archivedItemsRes] = await Promise.all([
        fetchApiV1({
          query: queries.getModifierGroups,
          type: "json",
          variables: { id: businessIdDoc, includeInactive: false },
        }),
        fetchApiV1({
          query: queries.getArchivedModifierGroups,
          type: "json",
          variables: { id: businessIdDoc },
        }),
        fetchApiV1({
          query: queries.getArchivedModifierCatalogItems,
          type: "json",
          variables: { id: businessIdDoc },
        }),
      ]);
      setGroups(Array.isArray(res) ? res : []);
      setArchivedGroups(Array.isArray(archivedRes) ? archivedRes : []);
      setArchivedItems(Array.isArray(archivedItemsRes) ? archivedItemsRes : []);
    } catch {
      setGroups([]);
      setArchivedGroups([]);
      setArchivedItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (businessIdDoc) void load();
  }, [businessIdDoc]);

  const handleCreate = async () => {
    if (!newName.trim() || !businessIdDoc) return;
    setCreating(true);
    try {
      const created = await fetchApiV1({
        query: queries.createModifierGroup,
        type: "json",
        variables: {
          id: businessIdDoc,
          args: {
            name: newName.trim(),
            selectionType: "MULTIPLE",
            maxSelections: 5,
            sections: [
              {
                name: "Opciones",
                selectionType: "MULTIPLE",
                minSelections: 0,
                maxSelections: 5,
                options: [],
              },
            ],
          },
        },
      });
      const g = created as { _id: string };
      toast.success("Grupo creado");
      setCreateOpen(false);
      setNewName("");
      router.push(`/${businessId}/offerings/modifiers/${g._id}`);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Error al crear");
    } finally {
      setCreating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!businessIdDoc || !deleteTarget) return;
    setDeleting(true);
    try {
      const result = (await fetchApiV1({
        query: queries.deleteModifierGroup,
        type: "json",
        variables: { id: businessIdDoc, _id: deleteTarget._id },
      })) as { mode: "HARD" | "SOFT"; referenceCount: number };
      offeringDeleteToast(`Grupo «${deleteTarget.name}»`, result, toast);
      setDeleteTarget(null);
      await load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Error al eliminar");
    } finally {
      setDeleting(false);
    }
  };

  const handleRestoreGroup = async (groupId: string, name: string) => {
    if (!businessIdDoc) return;
    setRestoring(true);
    try {
      await fetchApiV1({
        query: queries.restoreModifierGroup,
        type: "json",
        variables: { id: businessIdDoc, _id: groupId },
      });
      toast.success(`Grupo «${name}» restaurado`);
      await load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Error al restaurar");
    } finally {
      setRestoring(false);
    }
  };

  const handleRestoreItem = async (itemId: string, name: string) => {
    if (!businessIdDoc) return;
    setRestoring(true);
    try {
      await fetchApiV1({
        query: queries.restoreModifierCatalogItem,
        type: "json",
        variables: { id: businessIdDoc, _id: itemId },
      });
      toast.success(`Modificador «${name}» restaurado`);
      await load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Error al restaurar");
    } finally {
      setRestoring(false);
    }
  };

  const selectionLabel = (g: ModifierGroup) => {
    const sectionCount = g.sections?.length ?? 0;
    if (sectionCount > 1) return `${sectionCount} secciones`;
    if (sectionCount === 1) {
      const s = g.sections![0];
      return s.selectionType === "SINGLE" ? "Una" : `${s.minSelections}–${s.maxSelections}`;
    }
    return g.selectionType === "SINGLE" ? "Una" : `${g.minSelections}–${g.maxSelections}`;
  };

  const optionsCount = (g: ModifierGroup) => {
    const fromSections = g.sections?.reduce((sum, s) => sum + (s.options?.length ?? 0), 0);
    return fromSections && fromSections > 0 ? fromSections : g.options?.length ?? 0;
  };

  return (
    <>
      <OfferingsWorkspace>
        <OfferingsWorkspaceHeader
          icon={SlidersHorizontal}
          title="Modificadores"
          description="Grupos reutilizables de extras y complementos para productos y servicios."
          actions={
            canEdit ? (
              <div className="flex items-center gap-2">
                {!loading && groups.length > 0 ? (
                  <Badge variant="secondary" className="font-normal tabular-nums">
                    {groups.length}
                  </Badge>
                ) : null}
                <Button size="sm" onClick={() => setCreateOpen(true)}>
                  <Plus className="mr-1.5 h-4 w-4" />
                  Nuevo grupo
                </Button>
              </div>
            ) : null
          }
        />

        <OfferingsWorkspaceBody>
          {loading ? (
            <OfferingsListSkeleton />
          ) : groups.length === 0 ? (
            <OfferingsEmptyState
              icon={SlidersHorizontal}
              title="Aún no hay grupos"
              description='Crea uno para empezar, por ejemplo «Salsas extra» o «Servicios VIP».'
              action={
                canEdit ? (
                  <Button size="sm" onClick={() => setCreateOpen(true)}>
                    <Plus className="mr-1.5 h-4 w-4" />
                    Crear grupo
                  </Button>
                ) : null
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="min-w-[180px] pl-5">Nombre</TableHead>
                    <TableHead>Selección</TableHead>
                    <TableHead>Opciones</TableHead>
                    <TableHead>Precio</TableHead>
                    <TableHead className="pr-4 text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {groups.map((g) => (
                    <TableRow key={g._id} className="hover:bg-muted/40">
                      <TableCell className="pl-5">
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground sm:flex">
                            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
                          </div>
                          <div>
                            <div className="font-medium">{g.name}</div>
                            {g.isRequired ? (
                              <Badge variant="outline" className="mt-1 text-[10px] font-normal">
                                Obligatorio
                              </Badge>
                            ) : null}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{selectionLabel(g)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-normal tabular-nums">
                          {optionsCount(g)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {g.priceBehavior === "INCLUDED" ? `${g.includedQuantity} incl.` : "Adicional"}
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="outline" size="sm" className="h-8" asChild>
                            <Link href={`/${businessId}/offerings/modifiers/${g._id}`}>
                              <Pencil className="mr-1 h-3.5 w-3.5" />
                              Editar
                            </Link>
                          </Button>
                          {canEdit ? (
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              disabled={deleting || restoring}
                              onClick={() => setDeleteTarget(g)}
                              aria-label={`Eliminar ${g.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          <div className="px-4 pb-5 sm:px-5">
            <OfferingArchivedSection
              canEdit={canEdit}
              restoring={restoring}
              groups={archivedGroups.map((g) => ({
                id: g._id,
                title: g.name,
                values: (g.options ?? [])
                  .map((o) => o.catalogItem?.name)
                  .filter((n): n is string => Boolean(n)),
                onRestore: () => void handleRestoreGroup(g._id, g.name),
              }))}
              items={archivedItems.map((item) => ({
                id: item._id,
                title: item.name,
                subtitle: item.sku,
                onRestore: () => void handleRestoreItem(item._id, item.name),
              }))}
              description="Grupos o extras archivados por estar en uso. Las referencias en productos y facturas se conservan."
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
        title={`Eliminar grupo «${deleteTarget?.name ?? ""}»`}
        description={
          <>
            Si no está vinculado a productos, servicios o facturas, se eliminará permanentemente. Si está en
            uso, se archivará y dejará de aparecer al configurar nuevos artículos.
          </>
        }
      />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuevo grupo de modificadores</DialogTitle>
            <DialogDescription>
              Ej: &quot;Elige tus salsas&quot;, &quot;Extras de barbería&quot;, &quot;Garantía extendida&quot;.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Nombre del grupo</Label>
            <Input value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={() => void handleCreate()} disabled={creating || !newName.trim()}>
              {creating ? "Creando…" : "Crear y configurar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
