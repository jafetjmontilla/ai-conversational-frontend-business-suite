/** Niveles de gestión (orden de anidamiento; mayor = más interno / descendente). */
export const DOC_LEVELS = [
  {
    id: "platform",
    order: 1,
    title: "Plataforma",
    shortTitle: "Plataforma",
    description: "Control plane: tenants, usuarios del sistema y negocios.",
  },
  {
    id: "fleet",
    order: 2,
    title: "Flota / data plane",
    shortTitle: "Flota",
    description: "Runtime operativo: mongo_ops, worker, RAG y routing.",
  },
  {
    id: "business",
    order: 3,
    title: "Negocio / tenant",
    shortTitle: "Negocio",
    description: "Un tenant Suite: miembros, datos y ámbito /{businessId}.",
  },
  {
    id: "apps",
    order: 4,
    title: "Suite de aplicaciones",
    shortTitle: "Apps",
    description: "Módulos instalados y capabilities del negocio.",
  },
  {
    id: "channels",
    order: 5,
    title: "Canales",
    shortTitle: "Canales",
    description: "WhatsApp, Baileys y webhooks genéricos hacia la flota.",
  },
  {
    id: "agent",
    order: 6,
    title: "Configuración del agente",
    shortTitle: "Agente",
    description: "CSE, PAE, conocimiento, tools y personalidad.",
  },
  {
    id: "conversation",
    order: 7,
    title: "Roles de conversación",
    shortTitle: "Conversación",
    description: "customer / staff / admin en el turno del agente (no RBAC Suite).",
  },
  {
    id: "audience",
    order: 8,
    title: "Audiencias finales",
    shortTitle: "Audiencia",
    description: "Visitantes, tienda, embeds de oficina y consumidores del agente.",
  },
] as const;

export type DocLevelId = (typeof DOC_LEVELS)[number]["id"];

export function getDocLevel(id: DocLevelId) {
  const level = DOC_LEVELS.find((l) => l.id === id);
  if (!level) throw new Error(`Unknown doc level: ${id}`);
  return level;
}

export function getDocLevelOrder(id: DocLevelId): number {
  return getDocLevel(id).order;
}
