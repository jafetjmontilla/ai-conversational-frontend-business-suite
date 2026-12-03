---
paths:
  - "app/**"
  - "components/**"
  - "lib/navigation/**"
  - "lib/hooks/useAllowed.ts"
  - "lib/app-suite/**"
  - "lib/data/appSuiteApps.ts"
  - "lib/docs/**"
  - "lib/help/**"
  - "content/docs/**"
  - "content/help/**"
---
<!-- GENERADO por scripts/sync-agent-rules.mjs desde la fuente única (.cursor/rules/suite-docs-sync.mdc del repo raíz ai-conversational) — no editar aquí -->

> Mantener al día Ayuda (UI) y Docs técnicas (arquitectura) cuando se crea o modifica código de la Suite; ambas viven en frontend-business-suite.

# Sincronizar documentación Suite (Ayuda + Docs técnicas)

Hay **dos** documentaciones en `frontend-business-suite`. Si el cambio afecta pantallas, permisos, apps, canales, agente, flotas o roles, **actualízalas en el mismo cambio** (no dejar “docs después”).

## Qué es cada una

| Tipo | Rutas UI | Contenido | Catálogo | Visibilidad |
|------|----------|-----------|----------|-------------|
| **Ayuda** (usuario) | `/help`, `/{businessId}/help` | Cómo usar la UI | `lib/help/catalog.ts` + `content/help/*.md` | Siempre (prod y dev) |
| **Docs técnicas** (devs) | `/docs`, `/{businessId}/docs` | Arquitectura / niveles de gestión | `lib/docs/catalog.ts` + `content/docs/*.md` | Solo `NODE_ENV === "development"` (`lib/docs/env.ts`) |

ACL por rol: `lib/docs/access.ts` (técnicas) y `lib/help/catalog.ts` (`getHelpEntryLevel` / `canAccessHelpMeta`). Misma idea: nivel de entrada + descendentes.

## Cuándo actualizar **Ayuda**

Cambia `content/help/*.md` y, si hace falta, `lib/help/catalog.ts` cuando:

- Añades, quitas o renombras rutas / ítems de menú (`businessNav.ts`, `app/(sidebar)/**`).
- Cambias permisos visibles (`useAllowed`, roles negocio/sistema) o copy de pantallas.
- Añades o cambias apps / capabilities que alteren menús o FeatureGate.
- Introduces un flujo de UI nuevo (canales, CSE, PAE, catálogo, facturación, sitio público, logs, etc.).

Escribe en español, tono de usuario final: pasos en la interfaz, rutas `/{negocio}/…`, sin detalles de Atlas/mongo_ops/worker.

## Cuándo actualizar **Docs técnicas**

Cambia `content/docs/*.md` y, si hace falta, `lib/docs/catalog.ts` + `levels.ts` cuando:

- Cambias el modelo de niveles (plataforma → flota → negocio → apps → canales → agente → conversación → audiencia).
- Cambias control vs data plane, `Business.runtime`, snapshots, routing de webhooks.
- Cambias RBAC Suite vs roles de conversación, o el contrato multi-tenant del worker/MCP a nivel de producto.
- Añades un nivel o artículo técnico nuevo.

Tono de ingeniería: contratos, paths de código, variables, seguridad operativa.

## Checklist del agente (obligatorio en el mismo PR/cambio)

1. ¿El usuario de Suite nota algo distinto en menús o pantallas? → **Ayuda**.
2. ¿Cambia arquitectura, flotas, roles de gestión o pipeline? → **Docs técnicas**.
3. ¿Artículo nuevo? → entrada en el catálogo (`slug`, `level`, `file`) + `.md` en `content/...`.
4. ¿Cambia quién puede ver qué? → ajustar ACL / tests (`lib/docs/access.test.ts`, `lib/help/catalog.test.ts`).
5. No documentar secretos, connection strings ni tokens.

## Prohibido

- Dejar UI o contratos nuevos sin la guía correspondiente.
- Meter arquitectura profunda en Ayuda, o tutorials de clicks largos en Docs técnicas.
- Editar solo una de las dos cuando el cambio afecta a ambas audiencias.
