import { DOC_LEVELS, type DocLevelId } from "./levels";
import { canViewDoc, getEntryLevel } from "./access";
import type { BusinessRole, Role } from "@/lib/interfases";

export type DocMeta = {
  slug: string;
  level: DocLevelId;
  title: string;
  summary: string;
  /** Nombre de archivo bajo content/docs/ */
  file: string;
  /**
   * Si true, cualquier rol Suite autenticado con entry finito lo ve
   * (índice orientativo), sin exigir nivel platform.
   */
  visibleToAllRoles?: boolean;
};

/** Catálogo estático de documentación (un artículo principal por nivel + overview). */
export const DOCS_CATALOG: DocMeta[] = [
  {
    slug: "overview",
    level: "platform",
    title: "Cómo está organizada la documentación",
    summary:
      "Jerarquía de gestión, qué ve cada rol Suite y cómo navegar estos guías.",
    file: "overview.md",
    visibleToAllRoles: true,
  },
  {
    slug: "plataforma",
    level: "platform",
    title: "Plataforma (control plane)",
    summary:
      "Roles de sistema, Atlas como fuente de verdad, dashboard, negocios y usuarios.",
    file: "plataforma.md",
  },
  {
    slug: "flota",
    level: "fleet",
    title: "Flota y data plane",
    summary:
      "Runtime por flota: mongo_ops, worker, RAG, snapshots y seguridad operativa.",
    file: "flota.md",
  },
  {
    slug: "negocio",
    level: "business",
    title: "Negocio / tenant",
    summary:
      "BusinessMember, RBAC del negocio y el ámbito de rutas /{businessId}.",
    file: "negocio.md",
  },
  {
    slug: "apps",
    level: "apps",
    title: "Suite de aplicaciones",
    summary:
      "installedApps frente a RBAC, capabilities y FeatureGate.",
    file: "apps.md",
  },
  {
    slug: "canales",
    level: "channels",
    title: "Canales de mensajería",
    summary:
      "WhatsApp, Baileys y webhooks genéricos; conversationIds y encolado a la flota.",
    file: "canales.md",
  },
  {
    slug: "agente",
    level: "agent",
    title: "Configuración del agente",
    summary:
      "Personalidad, conocimiento, perfiles CSE, PAE, tools MCP y seeds de producto.",
    file: "agente.md",
  },
  {
    slug: "conversacion",
    level: "conversation",
    title: "Roles de conversación",
    summary:
      "customer, staff y admin en el turno del agente; filtros de knowledge y tools.",
    file: "conversacion.md",
  },
  {
    slug: "audiencia",
    level: "audience",
    title: "Audiencias finales",
    summary:
      "Visitantes del sitio, tienda, embeds de oficina y consumidores del asistente.",
    file: "audiencia.md",
  },
];

export function getDocBySlug(slug: string): DocMeta | undefined {
  return DOCS_CATALOG.find((d) => d.slug === slug);
}

export function canAccessDocMeta(
  doc: DocMeta,
  systemRole: Role | string | null | undefined,
  businessRole: BusinessRole | string | null | undefined = null
): boolean {
  if (doc.visibleToAllRoles) {
    return Number.isFinite(getEntryLevel(systemRole, businessRole));
  }
  return canViewDoc(doc.level, systemRole, businessRole);
}

export function listDocsForRole(
  systemRole: Role | string | null | undefined,
  businessRole: BusinessRole | string | null | undefined = null
): DocMeta[] {
  return DOCS_CATALOG.filter((d) => canAccessDocMeta(d, systemRole, businessRole));
}

export function groupDocsByLevel(docs: DocMeta[]): Array<{
  level: (typeof DOC_LEVELS)[number];
  docs: DocMeta[];
}> {
  return DOC_LEVELS.map((level) => ({
    level,
    docs: docs.filter((d) => d.level === level.id),
  })).filter((g) => g.docs.length > 0);
}
