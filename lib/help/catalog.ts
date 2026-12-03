import { DOC_LEVELS, getDocLevelOrder, type DocLevelId } from "@/lib/docs/levels";
import { getEntryLevel } from "@/lib/docs/access";
import type { BusinessRole, Role } from "@/lib/interfases";

export type HelpMeta = {
  slug: string;
  /** Reutiliza la jerarquía de niveles para filtrar por rol. */
  level: DocLevelId;
  title: string;
  summary: string;
  file: string;
  visibleToAllRoles?: boolean;
  /** Solo admin de negocio u operador/admin de plataforma. */
  requiresBusinessAdmin?: boolean;
};

const SYSTEM_ROLES: Role[] = ["system_admin", "system_operator", "system_viewer"];

/**
 * En ayuda de UI, el editor necesita guías del negocio (pantallas que usa).
 * La docs técnica sigue usando entry 4 para editor.
 */
export function getHelpEntryLevel(
  systemRole: Role | string | null | undefined,
  businessRole: BusinessRole | string | null | undefined = null
): number {
  if (systemRole && SYSTEM_ROLES.includes(systemRole as Role)) {
    return getEntryLevel(systemRole, businessRole);
  }
  if (businessRole === "business_editor") return 3;
  return getEntryLevel(systemRole, businessRole);
}

function isBusinessAdminLike(
  systemRole: Role | string | null | undefined,
  businessRole: BusinessRole | string | null | undefined
): boolean {
  if (systemRole === "system_admin" || systemRole === "system_operator") return true;
  return businessRole === "business_admin";
}

/** Guías de uso de la interfaz (usuario final de Suite). */
export const HELP_CATALOG: HelpMeta[] = [
  {
    slug: "primeros-pasos",
    level: "business",
    title: "Primeros pasos",
    summary: "Entrar, moverte por el menú y elegir el negocio con el que trabajas.",
    file: "primeros-pasos.md",
    visibleToAllRoles: true,
  },
  {
    slug: "panel-plataforma",
    level: "platform",
    title: "Panel de plataforma",
    summary: "Dashboard, listado de negocios y usuarios del sistema.",
    file: "panel-plataforma.md",
  },
  {
    slug: "tu-negocio",
    level: "business",
    title: "Tu negocio: resumen y datos",
    summary: "Pantalla de inicio del negocio y cómo editar los datos del perfil.",
    file: "tu-negocio.md",
  },
  {
    slug: "usuarios-accesos",
    level: "business",
    title: "Usuarios y accesos",
    summary: "Invitar personas, cambiar roles y quitar acceso al negocio.",
    file: "usuarios-accesos.md",
    requiresBusinessAdmin: true,
  },
  {
    slug: "suite-aplicaciones",
    level: "apps",
    title: "Suite de aplicaciones",
    summary: "Instalar o quitar módulos y entender por qué faltan menús.",
    file: "suite-aplicaciones.md",
  },
  {
    slug: "canales",
    level: "channels",
    title: "Canales de mensajería",
    summary: "Conectar WhatsApp u otros canales desde la pantalla Canales.",
    file: "canales.md",
  },
  {
    slug: "sitio-publico",
    level: "channels",
    title: "Sitio público",
    summary: "Configurar la presencia pública / landing del negocio.",
    file: "sitio-publico.md",
  },
  {
    slug: "asistente-atencion",
    level: "agent",
    title: "Asistente de atención (CSE)",
    summary: "Comportamiento, conocimiento, perfiles y herramientas del agente.",
    file: "asistente-atencion.md",
  },
  {
    slug: "memoria-pae",
    level: "agent",
    title: "Memoria y asistente personal (PAE)",
    summary: "Pantallas de memoria, skills, contactos y ajustes PAE.",
    file: "memoria-pae.md",
  },
  {
    slug: "catalogo-ventas",
    level: "apps",
    title: "Catálogo, inventario y ventas",
    summary: "Productos, stock, facturación y compras cuando las apps están activas.",
    file: "catalogo-ventas.md",
  },
  {
    slug: "logs-auditoria",
    level: "business",
    title: "Logs y auditoría",
    summary: "Consultar actividad y registros avanzados del negocio.",
    file: "logs-auditoria.md",
  },
];

export function getHelpBySlug(slug: string): HelpMeta | undefined {
  return HELP_CATALOG.find((d) => d.slug === slug);
}

export function canAccessHelpMeta(
  doc: HelpMeta,
  systemRole: Role | string | null | undefined,
  businessRole: BusinessRole | string | null | undefined = null
): boolean {
  if (doc.requiresBusinessAdmin && !isBusinessAdminLike(systemRole, businessRole)) {
    return false;
  }
  const entry = getHelpEntryLevel(systemRole, businessRole);
  if (!Number.isFinite(entry)) return false;
  if (doc.visibleToAllRoles) return true;
  return getDocLevelOrder(doc.level) >= entry;
}

export function listHelpForRole(
  systemRole: Role | string | null | undefined,
  businessRole: BusinessRole | string | null | undefined = null
): HelpMeta[] {
  return HELP_CATALOG.filter((d) => canAccessHelpMeta(d, systemRole, businessRole));
}

export function groupHelpByLevel(docs: HelpMeta[]): Array<{
  level: (typeof DOC_LEVELS)[number];
  docs: HelpMeta[];
}> {
  return DOC_LEVELS.map((level) => ({
    level,
    docs: docs.filter((d) => d.level === level.id),
  })).filter((g) => g.docs.length > 0);
}
