"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchApiV1, queries } from "@/lib/Fetching";
import type { Business, Attribute, AttributeValue } from "@/lib/interfases";
import { toast } from "sonner";
import { Layers, Plus, X, Sparkles, Trash2 } from "lucide-react";
import { useBusinessPermissions, useBusinessRole } from "@/lib/hooks/useAllowed";
import { OfferingsGenerateDialog } from "@/components/offerings/OfferingsGenerateDialog";
import type { OfferingsImportDraft } from "@/lib/offerings/importTypes";
import { ConfirmDeleteDialog } from "@/components/ConfirmDeleteDialog";
import { OfferingsEmptyState } from "@/components/offerings/OfferingsEmptyState";
import { OfferingsListSkeleton } from "@/components/offerings/OfferingsListSkeleton";
import {
  OfferingsWorkspace,
  OfferingsWorkspaceBody,
  OfferingsWorkspaceHeader,
} from "@/components/offerings/OfferingsWorkspace";
import { OfferingArchivedSection } from "@/components/offerings/OfferingArchivedSection";

type AttributeWithValues = Attribute & { values?: AttributeValue[] };

type DeleteTarget =
  | { type: "attribute"; attributeId: string; name: string }
  | { type: "value"; attributeId: string; valueId: string; name: string };

type DeleteAttributeValueResult = { _id: string; mode: "HARD" | "SOFT"; variantCount: number };
type DeleteAttributeResult = {
  _id: string;
  mode: "HARD" | "SOFT";
  variantCount: number;
  pricingReferenceCount: number;
  valuesAffected: number;
};

type ArchivedAttributeValue = {
  _id: string;
  attribute_id: string;
  attributeName: string;
  value: string;
  code?: string;
  deleted_at?: string;
};

type RestoreAttributeResult = { _id: string; name: string; valuesRestored: number };

export function AttributesCatalogContent() {
  const params = useParams();
  const router = useRouter();
  const businessId = params?.businessId as string;
  const prefersReducedMotion = useReducedMotion();
  const { businessRole } = useBusinessRole(businessId);
  const { canEditCurrentBusiness, canViewCurrentBusiness } = useBusinessPermissions(businessRole);

  const [business, setBusiness] = useState<Business | null>(null);
  const [attributes, setAttributes] = useState<AttributeWithValues[]>([]);
  const [archivedAttributes, setArchivedAttributes] = useState<AttributeWithValues[]>([]);
  const [archivedValues, setArchivedValues] = useState<ArchivedAttributeValue[]>([]);
  const [loading, setLoading] = useState(true);
  const businessIdDoc = business?._id;
  const [newAttrName, setNewAttrName] = useState("");
  const [newValueAttrId, setNewValueAttrId] = useState<string>("");
  const [newValueText, setNewValueText] = useState("");
  const [saving, setSaving] = useState(false);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<string[]>([]);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [restoring, setRestoring] = useState(false);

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
        if (cancelled) return;
        setBusiness(b || null);
      } catch {
        if (!cancelled) toast.error("Error al cargar el negocio");
      }
    })();
    return () => { cancelled = true; };
  }, [businessId]);

  useEffect(() => {
    if (!businessIdDoc) {
      setAttributes([]);
      setArchivedAttributes([]);
      setArchivedValues([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.all([
      fetchApiV1({
        query: queries.getAttributes,
        type: "json",
        variables: { id: businessIdDoc },
      }),
      fetchApiV1({
        query: queries.getArchivedAttributes,
        type: "json",
        variables: { id: businessIdDoc },
      }),
      fetchApiV1({
        query: queries.getArchivedAttributeValues,
        type: "json",
        variables: { id: businessIdDoc },
      }),
    ])
      .then(([activeRes, archivedAttrsRes, archivedValsRes]) => {
        if (cancelled) return;
        setAttributes(Array.isArray(activeRes) ? activeRes : []);
        setArchivedAttributes(Array.isArray(archivedAttrsRes) ? archivedAttrsRes : []);
        setArchivedValues(Array.isArray(archivedValsRes) ? archivedValsRes : []);
      })
      .catch(() => {
        if (!cancelled) toast.error("Error al cargar atributos");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [businessIdDoc]);

  const reloadAttributes = async () => {
    if (!businessIdDoc) return;
    const [activeRes, archivedAttrsRes, archivedValsRes] = await Promise.all([
      fetchApiV1({
        query: queries.getAttributes,
        type: "json",
        variables: { id: businessIdDoc },
      }),
      fetchApiV1({
        query: queries.getArchivedAttributes,
        type: "json",
        variables: { id: businessIdDoc },
      }),
      fetchApiV1({
        query: queries.getArchivedAttributeValues,
        type: "json",
        variables: { id: businessIdDoc },
      }),
    ]);
    setAttributes(Array.isArray(activeRes) ? activeRes : []);
    setArchivedAttributes(Array.isArray(archivedAttrsRes) ? archivedAttrsRes : []);
    setArchivedValues(Array.isArray(archivedValsRes) ? archivedValsRes : []);
  };

  const handleGenerateResult = (draft: OfferingsImportDraft) => {
    if (draft.attributes.length === 0) {
      toast.warning("No se detectaron atributos en el texto");
      return;
    }
    if (draft.attributes.length > 1) {
      toast.info(
        `Se detectaron ${draft.attributes.length} atributos. Usa "Importar con IA" en la barra superior para cargarlos todos.`
      );
    }
    const first = draft.attributes[0];
    setNewAttrName(first.name);
    setPendingValues(first.values ?? []);
    toast.success("Nombre y valores sugeridos. Revisa y crea el atributo.");
  };

  const handleCreateAttribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessIdDoc || !newAttrName.trim()) {
      toast.error("Nombre del atributo es obligatorio");
      return;
    }
    setSaving(true);
    try {
      const created = (await fetchApiV1({
        query: queries.createAttribute,
        type: "json",
        variables: { id: businessIdDoc, args: { name: newAttrName.trim() } },
      })) as Attribute;
      const valueRecords: AttributeValue[] = [];
      for (const val of pendingValues) {
        const v = val.trim();
        if (!v) continue;
        try {
          const valueCreated = (await fetchApiV1({
            query: queries.createAttributeValue,
            type: "json",
            variables: {
              id: businessIdDoc,
              args: { attribute_id: created._id, value: v },
            },
          })) as AttributeValue;
          valueRecords.push(valueCreated);
        } catch {
          // skip duplicate values
        }
      }
      setAttributes((prev) => [...prev, { ...created, values: valueRecords }]);
      setNewAttrName("");
      setPendingValues([]);
      setNewValueAttrId(created._id);
      toast.success(
        valueRecords.length
          ? `Atributo creado con ${valueRecords.length} valor(es)`
          : "Atributo creado"
      );
    } catch (e: unknown) {
      toast.error((e as { message?: string })?.message || "Error al crear atributo");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateValue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessIdDoc || !newValueAttrId || !newValueText.trim()) {
      toast.error("Atributo y valor son obligatorios");
      return;
    }
    setSaving(true);
    try {
      const created = (await fetchApiV1({
        query: queries.createAttributeValue,
        type: "json",
        variables: {
          id: businessIdDoc,
          args: { attribute_id: newValueAttrId, value: newValueText.trim() },
        },
      })) as AttributeValue;
      setAttributes((prev) =>
        prev.map((a) =>
          a._id === newValueAttrId ? { ...a, values: [...(a.values || []), created] } : a
        )
      );
      setNewValueText("");
      toast.success("Valor agregado");
    } catch (e: unknown) {
      toast.error((e as { message?: string })?.message || "Error al agregar valor");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!businessIdDoc || !deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === "value") {
        const result = (await fetchApiV1({
          query: queries.deleteAttributeValue,
          type: "json",
          variables: { _id: deleteTarget.valueId, id: businessIdDoc },
        })) as DeleteAttributeValueResult;
        setAttributes((prev) =>
          prev.map((a) =>
            a._id === deleteTarget.attributeId
              ? { ...a, values: (a.values || []).filter((v) => v._id !== deleteTarget.valueId) }
              : a
          )
        );
        if (result.mode === "SOFT") {
          toast.info(
            `Valor archivado (en uso por ${result.variantCount} variante${result.variantCount === 1 ? "" : "s"}). Las variantes existentes conservan la referencia.`
          );
          await reloadAttributes();
        } else {
          toast.success("Valor eliminado permanentemente");
        }
      } else {
        const result = (await fetchApiV1({
          query: queries.deleteAttribute,
          type: "json",
          variables: { _id: deleteTarget.attributeId, id: businessIdDoc },
        })) as DeleteAttributeResult;
        setAttributes((prev) => prev.filter((a) => a._id !== deleteTarget.attributeId));
        if (newValueAttrId === deleteTarget.attributeId) {
          setNewValueAttrId("");
        }
        if (result.mode === "SOFT") {
          const parts: string[] = [];
          if (result.variantCount > 0) {
            parts.push(`${result.variantCount} variante${result.variantCount === 1 ? "" : "s"}`);
          }
          if (result.pricingReferenceCount > 0) {
            parts.push(
              `${result.pricingReferenceCount} referencia${result.pricingReferenceCount === 1 ? "" : "s"} de precio`
            );
          }
          toast.info(
            `Atributo archivado${parts.length ? ` (en uso: ${parts.join(", ")})` : ""}. Las referencias existentes se conservan.`
          );
          await reloadAttributes();
        } else {
          toast.success(
            result.valuesAffected > 0
              ? `Atributo y ${result.valuesAffected} valor(es) eliminados permanentemente`
              : "Atributo eliminado permanentemente"
          );
        }
      }
      setDeleteTarget(null);
    } catch (e: unknown) {
      toast.error((e as { message?: string })?.message || "Error al eliminar");
    } finally {
      setDeleting(false);
    }
  };

  const handleRestoreAttribute = async (attributeId: string, name: string) => {
    if (!businessIdDoc) return;
    setRestoring(true);
    try {
      const result = (await fetchApiV1({
        query: queries.restoreAttribute,
        type: "json",
        variables: { _id: attributeId, id: businessIdDoc },
      })) as RestoreAttributeResult;
      await reloadAttributes();
      toast.success(
        result.valuesRestored > 0
          ? `Atributo «${name}» restaurado con ${result.valuesRestored} valor(es)`
          : `Atributo «${name}» restaurado`
      );
    } catch (e: unknown) {
      toast.error((e as { message?: string })?.message || "Error al restaurar atributo");
    } finally {
      setRestoring(false);
    }
  };

  const handleRestoreValue = async (valueId: string, valueName: string) => {
    if (!businessIdDoc) return;
    setRestoring(true);
    try {
      await fetchApiV1({
        query: queries.restoreAttributeValue,
        type: "json",
        variables: { _id: valueId, id: businessIdDoc },
      });
      await reloadAttributes();
      toast.success(`Valor «${valueName}» restaurado`);
    } catch (e: unknown) {
      toast.error((e as { message?: string })?.message || "Error al restaurar valor");
    } finally {
      setRestoring(false);
    }
  };

  const hasArchived = archivedAttributes.length > 0 || archivedValues.length > 0;

  if (!businessId) return null;
  if (!canViewCurrentBusiness?.()) {
    return (
      <div className="rounded-xl border bg-card p-6">
        <p className="text-muted-foreground">No tienes permiso para ver atributos.</p>
        <Button variant="outline" className="mt-4" onClick={() => router.push("/businesses")}>
          Volver
        </Button>
      </div>
    );
  }

  const canEdit = canEditCurrentBusiness?.();
  const mobilePanelTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: "tween" as const, duration: 0.3, ease: [0.32, 0.72, 0, 1] as const };

  const renderManagePanel = (options?: { onClose?: () => void }) => (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-start justify-between gap-3 border-b px-4 py-3.5 sm:px-5">
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-sm font-semibold">Gestionar atributos</h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Crea atributos y valores para generar variantes de producto.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {canEdit ? (
            <Button type="button" variant="outline" size="sm" className="h-8" onClick={() => setGenerateOpen(true)}>
              <Sparkles className="mr-1 h-3.5 w-3.5" />
              IA
            </Button>
          ) : null}
          {options?.onClose ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={options.onClose}
              aria-label="Cerrar"
            >
              <X className="h-4 w-4" />
            </Button>
          ) : null}
        </div>
      </div>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
        <form onSubmit={handleCreateAttribute} className="space-y-3 rounded-xl border bg-muted/20 p-4">
          <p className="text-sm font-medium">Nuevo atributo</p>
          <div className="space-y-2">
            <Label htmlFor="attrName">Nombre</Label>
            <Input
              id="attrName"
              value={newAttrName}
              onChange={(e) => setNewAttrName(e.target.value)}
              placeholder="Ej. Color"
              disabled={saving}
            />
          </div>
          {pendingValues.length > 0 ? (
            <p className="text-xs text-muted-foreground">Valores sugeridos: {pendingValues.join(", ")}</p>
          ) : null}
          <Button type="submit" size="sm" disabled={saving || !newAttrName.trim()}>
            <Plus className="mr-1 h-4 w-4" />
            {saving ? "Guardando…" : "Crear atributo"}
          </Button>
        </form>

        <form onSubmit={handleCreateValue} className="space-y-3 rounded-xl border bg-muted/20 p-4">
          <p className="text-sm font-medium">Agregar valor</p>
          <div className="space-y-2">
            <Label>Atributo</Label>
            <Select
              value={newValueAttrId}
              onValueChange={setNewValueAttrId}
              disabled={saving || attributes.length === 0}
            >
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar…" />
              </SelectTrigger>
              <SelectContent>
                {attributes.map((a) => (
                  <SelectItem key={a._id} value={a._id}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="valueText">Valor</Label>
            <Input
              id="valueText"
              value={newValueText}
              onChange={(e) => setNewValueText(e.target.value)}
              placeholder="Ej. Rojo"
              disabled={saving || attributes.length === 0}
            />
          </div>
          <Button
            type="submit"
            size="sm"
            variant="outline"
            disabled={saving || !newValueAttrId || !newValueText.trim()}
          >
            Agregar valor
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <OfferingsWorkspace sidePanel={canEdit ? renderManagePanel() : undefined}>
        <OfferingsWorkspaceHeader
          icon={Layers}
          title="Atributos"
          description={
            canEdit
              ? "Define atributos (Color, Talla…) y valores para generar variantes."
              : "Solo lectura. No tienes permiso para editar atributos."
          }
          actions={
            canEdit ? (
              <div className="flex items-center gap-2">
                {!loading && attributes.length > 0 ? (
                  <Badge variant="secondary" className="font-normal tabular-nums">
                    {attributes.length}
                  </Badge>
                ) : null}
                <Button
                  type="button"
                  size="sm"
                  className="md:hidden"
                  onClick={() => setMobilePanelOpen(true)}
                >
                  <Plus className="mr-1.5 h-4 w-4" />
                  Gestionar
                </Button>
              </div>
            ) : null
          }
        />

        <OfferingsWorkspaceBody className="p-4 sm:p-5">
          {loading ? (
            <OfferingsListSkeleton className="p-0" />
          ) : attributes.length === 0 && !hasArchived ? (
            <OfferingsEmptyState
              icon={Layers}
              compact
              title="Aún no hay atributos"
              description={
                canEdit
                  ? "Crea uno en el panel derecho o genera varios con IA."
                  : "Cuando existan atributos, aparecerán aquí."
              }
              action={
                canEdit ? (
                  <Button
                    type="button"
                    size="sm"
                    className="md:hidden"
                    onClick={() => setMobilePanelOpen(true)}
                  >
                    <Plus className="mr-1.5 h-4 w-4" />
                    Gestionar
                  </Button>
                ) : null
              }
            />
          ) : (
            <>
              {attributes.length > 0 ? (
                <ul className="space-y-2.5">
                  {attributes.map((attr) => (
                    <li
                      key={attr._id}
                      className="rounded-xl border bg-background px-4 py-3.5 transition-colors hover:bg-muted/20"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-medium">{attr.name}</div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {(attr.values || []).length} valor
                            {(attr.values || []).length === 1 ? "" : "es"}
                          </p>
                        </div>
                        {canEdit ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                            aria-label={`Eliminar atributo ${attr.name}`}
                            disabled={saving || deleting || restoring}
                            onClick={() =>
                              setDeleteTarget({
                                type: "attribute",
                                attributeId: attr._id,
                                name: attr.name,
                              })
                            }
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        ) : null}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(attr.values || []).length === 0 ? (
                          <span className="text-xs text-muted-foreground">Sin valores</span>
                        ) : (
                          (attr.values || []).map((v) => (
                            <span
                              key={v._id}
                              className="inline-flex items-center gap-1 rounded-full border bg-muted/50 px-2.5 py-1 text-xs"
                              title={v.code ? `priceKey: ${v.code}` : undefined}
                            >
                              {v.value}
                              {v.code &&
                              v.code !== v.value.toLowerCase().replace(/\s+/g, "_") ? (
                                <span className="text-muted-foreground">({v.code})</span>
                              ) : null}
                              {canEdit ? (
                                <button
                                  type="button"
                                  className="ml-0.5 rounded p-0.5 text-muted-foreground hover:bg-background/80 hover:text-destructive"
                                  aria-label={`Eliminar valor ${v.value}`}
                                  disabled={saving || deleting || restoring}
                                  onClick={() =>
                                    setDeleteTarget({
                                      type: "value",
                                      attributeId: attr._id,
                                      valueId: v._id,
                                      name: v.value,
                                    })
                                  }
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              ) : null}
                            </span>
                          ))
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-4 text-sm text-muted-foreground">No hay atributos activos.</p>
              )}

              <OfferingArchivedSection
                canEdit={canEdit}
                restoring={restoring || saving || deleting}
                groups={archivedAttributes.map((attr) => ({
                  id: attr._id,
                  title: attr.name,
                  values: (attr.values || []).map((v) => v.value),
                  onRestore: () => void handleRestoreAttribute(attr._id, attr.name),
                }))}
                items={archivedValues.map((v) => ({
                  id: v._id,
                  title: v.value,
                  subtitle: v.attributeName,
                  onRestore: () => void handleRestoreValue(v._id, v.value),
                }))}
                description="Elementos en uso que fueron ocultados. Puedes restaurarlos para usarlos de nuevo al crear variantes."
              />
            </>
          )}
        </OfferingsWorkspaceBody>
      </OfferingsWorkspace>

      <AnimatePresence>
        {canEdit && mobilePanelOpen ? (
          <>
            <motion.button
              type="button"
              aria-label="Cerrar panel"
              initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={mobilePanelTransition}
              className="fixed inset-0 z-40 bg-black/50 md:hidden"
              onClick={() => setMobilePanelOpen(false)}
            />
            <motion.div
              initial={{ x: prefersReducedMotion ? 0 : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: prefersReducedMotion ? 0 : "100%" }}
              transition={mobilePanelTransition}
              className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-hidden border-l bg-background shadow-xl md:hidden"
            >
              {renderManagePanel({ onClose: () => setMobilePanelOpen(false) })}
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>

      {canEdit ? (
        <OfferingsGenerateDialog
          open={generateOpen}
          onOpenChange={setGenerateOpen}
          businessIdDoc={businessIdDoc}
          scope="ATTRIBUTES"
          title="Generar atributo con IA"
          description='Ej: "Color: Rojo, Azul, Verde | Talla: S, M, L"'
          onResult={handleGenerateResult}
        />
      ) : null}

      <ConfirmDeleteDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
        onConfirm={() => void handleConfirmDelete()}
        loading={deleting}
        title={
          deleteTarget?.type === "attribute"
            ? `Eliminar atributo «${deleteTarget.name}»`
            : `Eliminar valor «${deleteTarget?.name ?? ""}»`
        }
        description={
          deleteTarget?.type === "attribute" ? (
            <>
              Si no está en uso, se eliminará permanentemente junto con sus valores. Si hay variantes o
              referencias de precio de extras, se archivará y dejará de aparecer al crear nuevas variantes.
            </>
          ) : (
            <>
              Si no está en uso en ninguna variante, se eliminará permanentemente. Si hay variantes que lo
              usan, se archivará y dejará de estar disponible para nuevas combinaciones.
            </>
          )
        }
      />
    </>
  );
}
