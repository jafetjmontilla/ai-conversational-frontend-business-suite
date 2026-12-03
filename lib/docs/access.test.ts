import { describe, expect, it } from "vitest";
import {
  canViewDoc,
  canViewLevel,
  getEntryLevel,
  ROLE_ENTRY_LEVEL,
} from "./access";
import { DOC_LEVELS, type DocLevelId } from "./levels";
import { listDocsForRole } from "./catalog";

const ALL_LEVELS = DOC_LEVELS.map((l) => l.id);

describe("getEntryLevel", () => {
  it("prioriza rol de sistema sobre businessRole", () => {
    expect(getEntryLevel("system_admin", "business_editor")).toBe(1);
    expect(getEntryLevel("system_operator", "business_admin")).toBe(2);
  });

  it("usa businessRole cuando no hay rol de sistema", () => {
    expect(getEntryLevel(null, "business_admin")).toBe(3);
    expect(getEntryLevel(undefined, "business_editor")).toBe(4);
    expect(getEntryLevel(null, "business_viewer")).toBe(3);
  });

  it("deniega sin roles", () => {
    expect(getEntryLevel(null, null)).toBe(Number.POSITIVE_INFINITY);
  });
});

describe("canViewLevel / canViewDoc (descendientes)", () => {
  it("system_admin ve todos los niveles", () => {
    for (const id of ALL_LEVELS) {
      expect(canViewLevel(id, "system_admin")).toBe(true);
      expect(canViewDoc(id, "system_admin")).toBe(true);
    }
  });

  it("system_operator no ve plataforma (1), sí flota y descendentes", () => {
    expect(canViewLevel("platform", "system_operator")).toBe(false);
    expect(canViewLevel("fleet", "system_operator")).toBe(true);
    expect(canViewLevel("audience", "system_operator")).toBe(true);
  });

  it("business_admin ve negocio (3) y descendentes, no plataforma ni flota", () => {
    expect(canViewLevel("platform", null, "business_admin")).toBe(false);
    expect(canViewLevel("fleet", null, "business_admin")).toBe(false);
    expect(canViewLevel("business", null, "business_admin")).toBe(true);
    expect(canViewLevel("apps", null, "business_admin")).toBe(true);
  });

  it("business_editor no ve niveles 1–3; sí apps y descendentes", () => {
    const hidden: DocLevelId[] = ["platform", "fleet", "business"];
    const visible: DocLevelId[] = ["apps", "channels", "agent", "conversation", "audience"];
    for (const id of hidden) {
      expect(canViewLevel(id, null, "business_editor")).toBe(false);
    }
    for (const id of visible) {
      expect(canViewLevel(id, null, "business_editor")).toBe(true);
    }
  });

  it("business_viewer y system_viewer empiezan en negocio", () => {
    expect(ROLE_ENTRY_LEVEL.business_viewer).toBe(3);
    expect(ROLE_ENTRY_LEVEL.system_viewer).toBe(3);
    expect(canViewLevel("business", "system_viewer")).toBe(true);
    expect(canViewLevel("fleet", "system_viewer")).toBe(false);
  });
});

describe("listDocsForRole", () => {
  it("system_admin ve el catálogo completo", () => {
    expect(listDocsForRole("system_admin").length).toBeGreaterThanOrEqual(9);
  });

  it("business_editor ve overview + apps…audiencia, no plataforma/flota/negocio", () => {
    const slugs = listDocsForRole(null, "business_editor").map((d) => d.slug);
    expect(slugs).toContain("overview");
    expect(slugs).not.toContain("plataforma");
    expect(slugs).not.toContain("flota");
    expect(slugs).not.toContain("negocio");
    expect(slugs).toContain("apps");
    expect(slugs).toContain("audiencia");
  });
});
