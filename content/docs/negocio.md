# Negocio / tenant

Un **negocio** (`Business`) es el tenant de Suite: unidad de aislamiento de configuración, miembros, canales, apps y agente. Casi toda la UI de producto vive bajo `/{businessId}/…`.

## Quién opera este nivel

Membresía vía `BusinessMember` (uid Firebase + `_id` del negocio + rol):

| Rol | Alcance |
|-----|---------|
| `business_admin` | Editar negocio, gestionar miembros, instalar apps, canales, IA. |
| `business_editor` | Editar contenido / conocimiento y configuración operativa permitida. |
| `business_viewer` | Solo lectura del negocio. |

Los roles `system_admin` / `system_operator` / `system_viewer` pueden entrar a cualquier negocio según permisos globales (el viewer solo lectura).

## Qué gestiona

- Datos del negocio (perfil, identidad comercial)
- Usuarios y accesos del tenant (`/{businessId}/users`)
- Canales de entrada
- Suite de aplicaciones instaladas
- Config del agente y conocimiento (según apps)
- Módulos ERP expuestos por apps (catálogo, inventario, facturación, compras)
- Sitio público / landing cuando aplica

## Superficie en la UI

Tras login, un miembro de negocio (sin rol sistema) suele ir al primer `/{businessId}`.

Navegación construida por `buildBusinessTopItems` / `buildBusinessNavGroups`:

- **Core** (sin app gate): Resumen, Suite de aplicaciones, Datos, Usuarios, Canales, Logs, Documentación
- **Gated por app**: catálogo, inventario, facturación, PAE, CSE, etc.

Permisos de menú (`negocio:ver`, `negocio:editar`, `negocio:usuarios`) se combinan con `installedApps`.

## Identidad del negocio

- `businessId` (slug) — usado en rutas, rooms Socket.IO `business:${businessId}`, y refs lógicas
- `_id` Mongo — usado en `BusinessMember.business_id` y algunas mutaciones GraphQL

No confundir ambos al cablear APIs o websockets.

## Runtime

Cada negocio apunta a una flota:

```ts
runtime: { fleetId: string; dataPlaneBaseUrl: string }
```

La config “de verdad” está en Atlas; el data plane consume snapshots. Ver documentación de Flota.

## RBAC en el frontend

`useAllowed({ businessRole })` en rutas `/{businessId}/*`:

- `negocio:editar` → system admin/operator **o** `business_admin`
- `negocio:usuarios` → system admin/operator **o** `business_admin`
- `negocio:ver` → system_* **o** cualquier `business_*`

Pasar siempre el `businessRole` del negocio activo; sin él, los permisos de negocio fallan aunque el usuario sea miembro.

## Tiempo real

Cambios colaborativos (p. ej. install/uninstall de apps) emiten `business:updated`. `BusinessProvider` + `useBusinessRealtimeSync` parchean la caché de React Query; no hace falta `router.refresh()` para sync de negocio.
