import { describe, expect, it } from "vitest";
import { canAccessHelpMeta, listHelpForRole } from "./catalog";

describe("help ACL", () => {
  it("system_admin ve panel de plataforma y usuarios", () => {
    const slugs = listHelpForRole("system_admin").map((d) => d.slug);
    expect(slugs).toContain("panel-plataforma");
    expect(slugs).toContain("usuarios-accesos");
    expect(slugs).toContain("primeros-pasos");
  });

  it("business_editor ve guías de negocio pero no usuarios-accesos ni plataforma", () => {
    const slugs = listHelpForRole(null, "business_editor").map((d) => d.slug);
    expect(slugs).toContain("primeros-pasos");
    expect(slugs).toContain("tu-negocio");
    expect(slugs).toContain("asistente-atencion");
    expect(slugs).not.toContain("usuarios-accesos");
    expect(slugs).not.toContain("panel-plataforma");
  });

  it("business_viewer no abre usuarios-accesos", () => {
    expect(
      canAccessHelpMeta(
        {
          slug: "usuarios-accesos",
          level: "business",
          title: "x",
          summary: "x",
          file: "x.md",
          requiresBusinessAdmin: true,
        },
        null,
        "business_viewer"
      )
    ).toBe(false);
  });
});
