# Cómo está organizada la documentación

Esta guía describe los **niveles de gestión** de kiterAi / Business Suite y qué documentación puede ver cada rol.

## Jerarquía (de fuera hacia dentro)

1. **Plataforma** — control plane (tenants, usuarios del sistema, negocios).
2. **Flota** — data plane operativo (mongo_ops, worker, RAG, routing).
3. **Negocio / tenant** — un `Business` y sus miembros Suite.
4. **Suite de aplicaciones** — módulos instalados y capabilities.
5. **Canales** — WhatsApp, Baileys, webhooks genéricos.
6. **Agente** — CSE, PAE, conocimiento, tools y personalidad.
7. **Roles de conversación** — `customer` / `staff` / `admin` en el turno del agente.
8. **Audiencias finales** — visitantes, tienda, embeds de oficina.

Cada nivel “contiene” a los siguientes. La documentación sigue esa misma anidación.

## Quién ve qué

El acceso es **jerárquico**: cada rol Suite ve la documentación de su **nivel de entrada** y todos los **descendentes** (más internos). No ve niveles superiores (más externos).

| Rol Suite | Empieza en | Ve |
|-----------|------------|-----|
| `system_admin` | Plataforma | Todo (1→8) |
| `system_operator` | Flota | 2→8 |
| `system_viewer` | Negocio | 3→8 |
| `business_admin` | Negocio | 3→8 |
| `business_editor` | Apps | 4→8 |
| `business_viewer` | Negocio | 3→8 |

Los roles de conversación (`customer`, `staff`, `admin` del agente) **no** inician sesión en Suite. Los artículos de conversación y audiencia son referencia para quienes configuran o operan el negocio.

## Dónde está esto en la interfaz

- Ámbito sistema (sin negocio activo): menú **Documentación** → `/docs`.
- Dentro de un negocio: **Documentación** → `/{businessId}/docs`.

El índice agrupa solo los artículos que tu rol puede abrir. Si intentas una URL de un nivel superior, verás un aviso de acceso denegado (no un error genérico).

## Dos dimensiones que no hay que mezclar

1. **RBAC Suite** (`system_*` / `business_*`): ¿puede este *usuario* administrar la Suite?
2. **Apps / capabilities**: ¿tiene este *negocio* el módulo instalado?

Un administrador de negocio puede tener permiso de editar y aun así no ver menús de facturación si la app no está instalada. La documentación de Apps explica esa separación.

## Relación con flotas

La configuración del negocio (perfil, canales, `Business.config`) vive en el **control plane** (Atlas). Las conversaciones, memorias PAE, prompt logs y el índice RAG viven en el **data plane** de la flota asignada (`Business.runtime.fleetId`). El artículo de Flota detalla el contrato operativo.
