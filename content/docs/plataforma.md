# Plataforma (control plane)

La **plataforma** es el nivel más externo de gestión: el control plane de Business Suite. Aquí se crean y administran tenants, usuarios del sistema y la asignación de negocios a flotas.

## Quién opera este nivel

Roles de sistema (claims Firebase + `User.role`):

| Rol | Alcance |
|-----|---------|
| `system_admin` | Administración global: sistema y cualquier negocio. |
| `system_operator` | Crear/editar negocios y usuarios de sistema y de negocios. |
| `system_viewer` | Solo lectura del sistema (y, vía membresía, lectura de negocio). |

Definidos en `api-business-suite` (`constants/roles.ts`) y aplicados en el frontend con `useAllowed()`.

## Qué gestiona

- **Tenants / negocios** (`Business`): alta, edición, baja, invitaciones.
- **Usuarios del sistema** y listados globales.
- **Fuente de verdad de configuración**: MongoDB Atlas (`MONGO_URI`, base de control). Incluye members, ERP, `Business.config` y `Business.runtime`.
- **Registro de flotas** (visibilidad operativa vía GraphQL `listFleets`, gated a sistema).

## Superficie en la UI

Con rol de sistema, tras login se redirige a `/dashboard`.

| Ruta | Uso |
|------|-----|
| `/dashboard` | Resumen de ámbito sistema |
| `/businesses` | Listado y gestión de negocios |
| `/users` | Usuarios del sistema |
| `/docs` | Esta documentación |

Los roles de sistema también pueden entrar a cualquier `/{businessId}` y actuar con permisos de negocio (`negocio:*` incluye roles sistema en las conditions).

## Control plane vs data plane

| Plano | Dónde | Qué vive |
|-------|--------|----------|
| **Control** | `api-business-suite` + Atlas | businesses (fuente de verdad), users, members, invitations, ERP, config |
| **Data (flota)** | mongo_ops + worker + RAG + session-gateway + api-agent-ops | conversaciones, PAE, memorias, prompt logs, knowledge items, snapshots |

Cada negocio tiene `Business.runtime: { fleetId, dataPlaneBaseUrl }`. Cambiar runtime o config relevante exige sincronizar el snapshot hacia la flota.

## Permisos clave (frontend)

Ejemplos del mapa `DEFAULT_PERMISSIONS`:

- `negocios:ver|crear|editar|eliminar` → `system_admin`, `system_operator`
- `usuarios:*` → mismos roles
- `negocio:ver` → roles sistema **o** `business_*` vía `BusinessMember`

## Buenas prácticas

1. No escribir datos operativos (conversaciones, PAE) en Atlas “porque la suite está ahí”.
2. Tras mutar `config` / channels / runtime, asegurar push de snapshot a la flota.
3. Usar `system_viewer` para auditoría sin capacidad de mutación.
4. Documentación y menús de plataforma son visibles sobre todo a `system_admin`; `system_operator` entra por flota hacia abajo.
