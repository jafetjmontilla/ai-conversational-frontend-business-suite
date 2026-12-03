# Configuración del agente

Este nivel cubre cómo un negocio configura su **asistente**: personalidad, conocimiento, perfiles CSE, PAE, tools y proveedores de datos. La config vive en el control plane (`Business.config`) y se ejecuta en la flota (worker + RAG).

## Quién opera este nivel

- Admins / editores del negocio (`negocio:editar` / `negocio:ver` según pantalla) con las apps de agente instaladas.
- Ingeniería de producto vía **seeds** para tenants producto (ej. `epod`): la UI no es la única fuente de verdad.

## Apps relacionadas

| App | UI típica |
|-----|-----------|
| `agente-atencion-cliente` | Comportamiento, knowledge, perfiles CSE, tools, auditoría |
| `agente-asistente-personal` | Memoria y PAE (`/ai/memory/*`) |
| `siscav` | Pantallas SISCAV |

Sin la app activa, el menú se oculta; los formularios pueden mostrar el control deshabilitado con hint a App Suite.

## Bloques de configuración

### Personalidad y comportamiento

`config.personality` (tono, idioma, instrucciones) y pantallas bajo `/ai/behavior`. Define cómo habla el agente, no qué datos puede leer.

### Conocimiento (RAG)

Fuentes en `config` / knowledge sources con **ACL por rol de conversación** (`roles: customer|staff|admin`). Indexación FAISS por `businessId` en Knowledge-RAG. Tras indexar, se invalida caché semántica del worker.

Pantallas: `/knowledge/*`, auditoría `/ai/audit`.

### Perfiles CSE

Perfiles de atención al cliente (`/ai/profiles`), incluyendo `externalRole` alineado con roles de conversación. Herramientas disponibles pueden variar por perfil/rol.

### PAE (asistente personal)

`config.agent.pae.*`: memoria, skills, workflows, subagentes, ajustes. UI bajo `/ai/memory/*`. Datos de runtime (episodios, contactos) en mongo_ops de la flota; la suite los expone vía BFF ops.

### Tools y MCP de tenant

Allowlist de tools y `dataProviders` en config del business. Los servidores `mcp-*` son la fachada de dominio del tenant; el worker es multi-tenant y **no** debe llevar lógica/URLs/prompts de un tenant concreto.

Al añadir una tool de tenant: tool MCP + allowlist + wiring de seed/registry en el mismo cambio.

## Seeds de producto

Ejemplo `epod`: FAQs, protocolos, personalidad y MCP se mantienen en scripts (`seedEpodProductBusiness.ts`, `productTenantMcpEpod.ts`). Cambios de producto deben ir al seed, no solo a Mongo “a mano”.

## Multi-tenant (regla de oro)

El core del worker (PAE/CSE) no conoce un dominio de negocio. Lo específico va en:

1. MCP del tenant (`mcp-<tenant>`)
2. `Business.config` / `config.agent.pae.*`
3. Scripts del tenant bajo `mcp-<tenant>/scripts/` o seeds de suite

## Snapshot

Cualquier cambio relevante de agente/config debe propagarse al data plane (`business_snapshots`). Si el agente “no ve” un cambio reciente, revisar sync de flota antes de tocar el worker.
