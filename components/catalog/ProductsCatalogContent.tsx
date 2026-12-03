"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { InputSearch } from "@/components/InputSearch";
import { fetchApiV1, queries } from "@/lib/Fetching";
import type { Business, Product } from "@/lib/interfases";
import { toast } from "sonner";
import { MousePointerClick, Package, Plus, Settings2 } from "lucide-react";
import { useBusinessPermissions, useBusinessRole } from "@/lib/hooks/useAllowed";
import { InventoryModeBadge } from "@/components/offerings/InventoryModeBadge";
import { getProductInventoryMode } from "@/lib/offerings/inventoryModeLabels";
import { ProductFormPanel } from "@/components/catalog/ProductFormPanel";
import { cn } from "@/lib/utils";
import { OfferingArchivedSection } from "@/components/offerings/OfferingArchivedSection";
import { OfferingsEmptyState } from "@/components/offerings/OfferingsEmptyState";
import { OfferingsListSkeleton } from "@/components/offerings/OfferingsListSkeleton";
import {
  OfferingsSidePanelEmpty,
  OfferingsWorkspace,
  OfferingsWorkspaceBody,
  OfferingsWorkspaceHeader,
  OfferingsWorkspaceToolbar,
} from "@/components/offerings/OfferingsWorkspace";
import { formatMinor, toCurrencyCode } from "@/lib/money";

type ProductWithVariants = Product & {
  category?: { _id: string; name: string } | null;
  variants?: { _id: string; sku: string; stock_quantity: number; price_override_minor: number | null }[];
};

type ArchivedProduct = ProductWithVariants & { deleted_at?: string };

export function ProductsCatalogContent() {
  const params = useParams();
  const router = useRouter();
  const businessId = params?.businessId as string;
  const prefersReducedMotion = useReducedMotion();
  const { businessRole } = useBusinessRole(businessId);
  const { canEditCurrentBusiness, canViewCurrentBusiness } = useBusinessPermissions(businessRole);

  const [business, setBusiness] = useState<Business | null>(null);
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [archivedProducts, setArchivedProducts] = useState<ArchivedProduct[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState(false);
  const [selected, setSelected] = useState<ProductWithVariants | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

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
        if (cancelled) return;
        setBusiness(b || null);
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
      setProducts([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.all([
      fetchApiV1({
        query: queries.getProducts,
        type: "json",
        variables: { id: businessIdDoc, limit: 500, includeNonSellable: true },
      }),
      fetchApiV1({
        query: queries.getArchivedProducts,
        type: "json",
        variables: { id: businessIdDoc },
      }),
    ])
      .then(([activeRes, archivedRes]) => {
        if (cancelled) return;
        setProducts(Array.isArray(activeRes) ? activeRes : []);
        setArchivedProducts(Array.isArray(archivedRes) ? archivedRes : []);
      })
      .catch(() => {
        if (!cancelled) toast.error("Error al cargar productos");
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
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        p.variants?.some((v) => v.sku.toLowerCase().includes(q))
    );
  }, [products, query]);

  const selectProduct = (product: ProductWithVariants, openMobile = false) => {
    setSelected(product);
    setCreateOpen(false);
    if (openMobile) setMobilePanelOpen(true);
  };

  const openNewProduct = () => {
    setSelected(null);
    setCreateOpen(true);
    setMobilePanelOpen(true);
  };

  const closeRightPanel = () => {
    setCreateOpen(false);
    setMobilePanelOpen(false);
  };

  const handleProductCreated = async (product: ProductWithVariants) => {
    if (!businessIdDoc) return;
    try {
      const full = (await fetchApiV1({
        query: queries.getProduct,
        type: "json",
        variables: { id: businessIdDoc, _id: product._id },
      })) as ProductWithVariants | null;
      const next = full ?? { ...product, variants: product.variants ?? [] };
      setProducts((prev) => [next, ...prev]);
      setSelected(next);
      setCreateOpen(false);
    } catch {
      setProducts((prev) => [{ ...product, variants: product.variants ?? [] }, ...prev]);
      setSelected({ ...product, variants: product.variants ?? [] });
      setCreateOpen(false);
    }
    setMobilePanelOpen(false);
  };

  const handleProductUpdated = (updated: ProductWithVariants) => {
    setProducts((prev) => prev.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)));
    setSelected((prev) => (prev?._id === updated._id ? { ...prev, ...updated } : prev));
  };

  const handleProductDeleted = async (productId: string) => {
    setProducts((prev) => prev.filter((p) => p._id !== productId));
    setSelected(null);
    setCreateOpen(false);
    setMobilePanelOpen(false);
    if (!businessIdDoc) return;
    try {
      const archivedRes = await fetchApiV1({
        query: queries.getArchivedProducts,
        type: "json",
        variables: { id: businessIdDoc },
      });
      setArchivedProducts(Array.isArray(archivedRes) ? archivedRes : []);
    } catch {
      // ignore refresh errors
    }
  };

  const handleRestoreProduct = async (productId: string, name: string) => {
    if (!businessIdDoc) return;
    setRestoring(true);
    try {
      const result = (await fetchApiV1({
        query: queries.restoreProduct,
        type: "json",
        variables: { id: businessIdDoc, _id: productId },
      })) as { variantsRestored: number };
      const [activeRes, archivedRes] = await Promise.all([
        fetchApiV1({
          query: queries.getProducts,
          type: "json",
          variables: { id: businessIdDoc, limit: 500, includeNonSellable: true },
        }),
        fetchApiV1({
          query: queries.getArchivedProducts,
          type: "json",
          variables: { id: businessIdDoc },
        }),
      ]);
      setProducts(Array.isArray(activeRes) ? activeRes : []);
      setArchivedProducts(Array.isArray(archivedRes) ? archivedRes : []);
      toast.success(
        result.variantsRestored > 0
          ? `Producto «${name}» restaurado con ${result.variantsRestored} variante(s)`
          : `Producto «${name}» restaurado`
      );
    } catch (e: unknown) {
      toast.error((e as { message?: string })?.message || "Error al restaurar");
    } finally {
      setRestoring(false);
    }
  };

  const mobilePanelTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: "tween" as const, duration: 0.3, ease: [0.32, 0.72, 0, 1] as const };

  const currency = toCurrencyCode(business?.billingBaseCurrency ?? business?.currency);

  const renderRightPanel = (options?: { className?: string; onClose?: () => void }) => {
    const handleClose = () => {
      closeRightPanel();
      options?.onClose?.();
    };

    if (selected || (createOpen && canEdit)) {
      return (
        <ProductFormPanel
          businessId={businessId}
          businessIdDoc={businessIdDoc}
          productId={selected?._id ?? null}
          canEdit={canEdit}
          className={cn("h-full border-0 shadow-none rounded-none", options?.className)}
          onClose={options?.onClose ? handleClose : createOpen && !selected ? () => setCreateOpen(false) : undefined}
          onProductCreated={handleProductCreated}
          onProductUpdated={handleProductUpdated}
          onProductDeleted={handleProductDeleted}
        />
      );
    }
    return (
      <OfferingsSidePanelEmpty
        icon={MousePointerClick}
        title="Detalle del producto"
        description={
          canEdit
            ? "Selecciona una fila para editarla, o pulsa Nuevo para crear un producto."
            : "Selecciona una fila de la tabla para ver el detalle."
        }
      />
    );
  };

  if (!businessId) return null;
  if (!canViewCurrentBusiness?.()) {
    return (
      <div className="rounded-xl border bg-card p-6">
        <p className="text-muted-foreground">No tienes permiso para ver el inventario de este negocio.</p>
        <Button variant="outline" className="mt-4" onClick={() => router.push("/businesses")}>
          Volver
        </Button>
      </div>
    );
  }

  const newProductButton = canEdit ? (
    <Button
      type="button"
      size="sm"
      className="shrink-0"
      disabled={!businessIdDoc || loading}
      onClick={openNewProduct}
    >
      <Plus className="mr-1.5 h-4 w-4" />
      Nuevo producto
    </Button>
  ) : null;

  return (
    <>
      <OfferingsWorkspace sidePanel={renderRightPanel()}>
        <OfferingsWorkspaceHeader
          icon={Package}
          title="Productos"
          description="Maestro y variantes (SKU). Haz clic en una fila para editar en el panel."
          actions={newProductButton}
        />
        <OfferingsWorkspaceToolbar
          meta={
            !loading && products.length > 0 ? (
              <Badge variant="secondary" className="font-normal tabular-nums">
                {query.trim()
                  ? `${filtered.length} de ${products.length}`
                  : `${products.length} producto${products.length === 1 ? "" : "s"}`}
              </Badge>
            ) : null
          }
        >
          <InputSearch
            placeholder="Buscar por nombre, marca o SKU…"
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
              icon={Package}
              title={query.trim() ? "Sin resultados" : "Aún no hay productos"}
              description={
                query.trim()
                  ? "Prueba con otro nombre, marca o SKU."
                  : canEdit
                    ? "Crea el primero o usa «Importar con IA» para cargar un catálogo rápido."
                    : "Cuando haya productos en el catálogo, aparecerán aquí."
              }
              action={
                !query.trim() && canEdit ? (
                  <Button type="button" size="sm" disabled={!businessIdDoc} onClick={openNewProduct}>
                    <Plus className="mr-1.5 h-4 w-4" />
                    Crear producto
                  </Button>
                ) : null
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="min-w-[200px] pl-5">Producto</TableHead>
                    <TableHead className="min-w-[110px]">Inventario</TableHead>
                    <TableHead className="min-w-[120px]">Categoría</TableHead>
                    <TableHead className="min-w-[100px]">Precio base</TableHead>
                    <TableHead className="min-w-[72px]">Variantes</TableHead>
                    <TableHead className="min-w-[56px] pr-4 md:hidden">Editar</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((product) => {
                    const mode = getProductInventoryMode(product);
                    const totalStock = (product.variants ?? []).reduce(
                      (sum, v) => sum + (v.stock_quantity ?? 0),
                      0
                    );
                    const isSelected = selected?._id === product._id;
                    return (
                      <TableRow
                        key={product._id}
                        className={cn(
                          "group transition-colors md:cursor-pointer",
                          isSelected
                            ? "bg-primary/5 hover:bg-primary/5"
                            : "hover:bg-muted/40"
                        )}
                        onClick={() => {
                          if (
                            typeof window !== "undefined" &&
                            window.matchMedia("(min-width: 768px)").matches
                          ) {
                            selectProduct(product);
                          }
                        }}
                      >
                        <TableCell className="pl-5">
                          <div className="flex items-start gap-3">
                            <div
                              className={cn(
                                "mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground sm:flex",
                                isSelected && "bg-primary/10 text-primary"
                              )}
                            >
                              <Package className="h-3.5 w-3.5" aria-hidden />
                            </div>
                            <div className="min-w-0">
                              <span
                                className={cn(
                                  "font-medium",
                                  isSelected && "text-foreground"
                                )}
                              >
                                {product.name}
                              </span>
                              {product.description ? (
                                <p className="mt-0.5 max-w-[240px] truncate text-xs text-muted-foreground">
                                  {product.description}
                                </p>
                              ) : null}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col items-start gap-1">
                            <InventoryModeBadge mode={mode} />
                            {mode.key === "direct_stock" ? (
                              <span className="text-xs tabular-nums text-muted-foreground" title="Suma de stock en variantes">
                                Stock {totalStock}
                              </span>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {product.category?.name ?? "—"}
                        </TableCell>
                        <TableCell className="tabular-nums text-sm">
                          {formatMinor(product.base_price_minor ?? 0, currency)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-normal tabular-nums">
                            {product.variants?.length ?? 0}
                          </Badge>
                        </TableCell>
                        <TableCell className="pr-4 md:hidden">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-8 w-8 p-0"
                            aria-label={`Editar ${product.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectProduct(product, true);
                            }}
                          >
                            <Settings2 className="h-3.5 w-3.5" />
                          </Button>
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
              groups={archivedProducts.map((p) => ({
                id: p._id,
                title: p.name,
                values: (p.variants ?? []).map((v) => v.sku),
                onRestore: () => void handleRestoreProduct(p._id, p.name),
              }))}
            />
          </div>
        </OfferingsWorkspaceBody>
      </OfferingsWorkspace>

      <AnimatePresence>
        {mobilePanelOpen && (selected || createOpen) ? (
          <>
            <motion.button
              type="button"
              aria-label="Cerrar panel"
              initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={mobilePanelTransition}
              className="fixed inset-0 z-40 bg-black/50 md:hidden"
              onClick={closeRightPanel}
            />
            <motion.div
              initial={{ x: prefersReducedMotion ? 0 : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: prefersReducedMotion ? 0 : "100%" }}
              transition={mobilePanelTransition}
              className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-hidden bg-background shadow-xl md:hidden"
            >
              {renderRightPanel({
                className: "h-full rounded-none border-0",
                onClose: closeRightPanel,
              })}
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
