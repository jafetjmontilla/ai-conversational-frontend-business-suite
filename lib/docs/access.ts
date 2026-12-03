import type { BusinessRole, Role } from "@/lib/interfases";
import { getDocLevelOrder, type DocLevelId } from "./levels";

/**
 * Nivel de entrada por rol Suite.
 * El usuario ve docs con `level.order >= entry` (su nivel y descendentes).
 */
export const ROLE_ENTRY_LEVEL: Record<Role | BusinessRole, number> = {
  system_admin: 1,
  system_operator: 2,
  system_viewer: 3,
  business_admin: 3,
  business_editor: 4,
  business_viewer: 3,
};

/** Roles de sistema tienen prioridad sobre el rol de negocio. */
const SYSTEM_ROLES: Role[] = ["system_admin", "system_operator", "system_viewer"];

/**
 * Resuelve el nivel de entrada efectivo.
 * - Con rol de sistema: usa ese rol.
 * - Sin rol de sistema pero con businessRole: usa el del negocio.
 * - Sin ninguno: deniega (Infinity → no ve nada).
 */
export function getEntryLevel(
  systemRole: Role | string | null | undefined,
  businessRole: BusinessRole | string | null | undefined = null
): number {
  if (systemRole && SYSTEM_ROLES.includes(systemRole as Role)) {
    return ROLE_ENTRY_LEVEL[systemRole as Role];
  }
  if (businessRole && businessRole in ROLE_ENTRY_LEVEL) {
    return ROLE_ENTRY_LEVEL[businessRole as BusinessRole];
  }
  return Number.POSITIVE_INFINITY;
}

export function canViewLevel(
  levelId: DocLevelId,
  systemRole: Role | string | null | undefined,
  businessRole: BusinessRole | string | null | undefined = null
): boolean {
  const entry = getEntryLevel(systemRole, businessRole);
  return getDocLevelOrder(levelId) >= entry;
}

export function canViewDoc(
  levelId: DocLevelId,
  systemRole: Role | string | null | undefined,
  businessRole: BusinessRole | string | null | undefined = null
): boolean {
  return canViewLevel(levelId, systemRole, businessRole);
}

export function filterVisibleLevels(
  levelIds: readonly DocLevelId[],
  systemRole: Role | string | null | undefined,
  businessRole: BusinessRole | string | null | undefined = null
): DocLevelId[] {
  return levelIds.filter((id) => canViewLevel(id, systemRole, businessRole));
}
