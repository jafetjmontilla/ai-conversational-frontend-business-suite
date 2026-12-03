# Audiencias finales

Las **audiencias finales** consumen el producto ya configurado: visitan el sitio, compran, chatean por WhatsApp o usan un embed en oficina. No administran Business Suite (salvo que además sean miembros con login).

## Quiénes son

| Audiencia | Superficie típica |
|-----------|-------------------|
| Visitante público | Landing / sitio público del negocio |
| Comprador | Tienda / checkout (apps de storefront) |
| Usuario de canal | WhatsApp u otro canal → agente CSE/PAE |
| Oficina embebida | p. ej. ePOD: asistente dentro de pantallas de producto |
| Usuario CRM de marca | Opera pantallas CRM vía agente/MCP; jerarquía *marca / grupos* es de producto CRM, no Suite `BusinessMember` |

## Qué configura el negocio (nivel superior)

Desde Suite, con permisos de edición y apps adecuadas:

- `/{businessId}/sitio-publico` — branding y contenidos públicos
- Apps `landing-page` / tienda online
- Canales y agente (qué puede hacer cada rol de conversación)
- Seeds de producto para embeds (ePOD: tools `ui_*` alineadas a pantallas de oficina)

La audiencia **no** ve estos paneles; ve el resultado.

## Experiencia esperada

1. Entrada clara (web, WhatsApp, iframe).
2. El agente responde con el tono del negocio y el conocimiento permitido a su rol de conversación.
3. Acciones de producto (navegar UI, crear leads, consultar pedidos) pasan por tools MCP del tenant, no por lógica hardcodeada en el worker.
4. Datos operativos (hilos, memorias) quedan en la flota del negocio.

## Separación de jerarquías

- **Suite**: Plataforma → Flota → Negocio → Apps → Canales → Agente → Conversación → Audiencia.
- **CRM (producto)**: marca comercial + grupos de negocios (fichas) bajo la sesión de marca. Eso **no** inserta un nivel entre Plataforma y `Business` de Suite; es dominio del tenant CRM (`mcp-crm`).

## Checklist de go-live para una audiencia

1. App(s) de superficie instaladas y probadas en móvil/desktop.
2. Canal verificado y enrutado a la flota correcta.
3. Knowledge y roles de conversación revisados (nada sensible a `customer` sin querer).
4. Snapshot de config en la flota actualizado.
5. Prueba end-to-end: mensaje real → respuesta → side-effect (si hay tools).

## Privacidad y seguridad

- No exponer Mongo ops ni tokens al browser público.
- Storefront y embeds usan APIs pensadas para el cliente; la Suite admin queda autenticada con Firebase y RBAC.
- Memorias y prompt logs son datos sensibles de flota: acceso solo vía Suite/ops con permisos de negocio.
