# Flota y data plane

Una **flota** es una unidad de runtime del data plane: aislamiento operativo (Mongo local, Redis, worker, Knowledge-RAG, session-gateway, api-agent-ops) donde corren las conversaciones y el agente.

Este nivel lo operan roles de plataforma / infra. En Suite no hay un “rol flota” en el sidebar; la gestión es operativa (scripts, PM2, secrets) más la asignación `Business.runtime` desde el control plane.

## Modelo

```
Control plane (Atlas + api-business-suite)
        │  Business.runtime.fleetId
        ▼
Data plane flota (mongo_ops + worker + RAG + …)
```

| Campo en negocio | Significado |
|------------------|-------------|
| `runtime.fleetId` | Identificador de flota (ej. `fleet-shared-1`) |
| `runtime.dataPlaneBaseUrl` | Base HTTPS del plano ops (ej. `https://ops-shared-1.sistemasjaihom.com`) |

Tipos de flota (`Fleet.kind`): **shared** (varios tenants) o **dedicated** (típicamente un tenant o allowlist).

## Qué vive en la flota

- Colas Redis / BullMQ (`whatsapp-messages`, `generic-webhooks`, …)
- Conversaciones, episodios PAE, memorias de usuario, prompt logs
- Knowledge items / drafts e índices FAISS por `businessId`
- `business_snapshots` (y espejo `businesses`) para que worker/RAG lean config sin pegarle a Atlas

El worker, RAG y session-gateway usan `MONGODB_URI` de **mongo_ops**, no Atlas.

## Snapshots

Cuando el control plane cambia config, canales o runtime, debe sincronizar hacia la flota (`pushBusinessSnapshotToFleet` / seeds como `seedFleetShared1.ts`). Sin snapshot actualizado, el agente puede operar con config vieja.

## Routing de webhooks

Los webhooks del control plane encolan hacia el Redis de la flota correcta (`fleetRouter`, mapa `FLEET_ROUTING_MAP_JSON`). Regla fail-closed: no enviar a la flota equivocada.

## Seguridad operativa

- Mongo ops solo en `127.0.0.1:27017`; no exponer el puerto a Internet.
- Auth SCRAM y usuarios least-privilege (`ops_worker`, `ops_rag`, `ops_agent_api`, `ops_session`, `ops_backup`).
- Secrets en `ops/secrets/` (mode 600), fuera de git.
- `api-agent-ops` `/internal/*`: localhost + token de control plane.
- Suite usa `MONGO_URI` (gestión) y `OPS_MONGO_URI` (lectura/ops BFF); no mezclar.

## Shared vs dedicated

Mismo contrato (`runtime.fleetId`). Dedicated = otra instancia mongo_ops + stack + DNS `ops-<fleetId>.…`. Checklist típico: nueva VPS o mongod, DNS, `assign-tenant-fleet`, drain de colas, mapa de webhooks.

## Relación con el trabajador multi-tenant

La flota es **infra**. El worker sigue siendo multi-tenant: no hardcodear `fleet-shared-1` ni URLs de un tenant en el core del worker. Lo específico del tenant va en MCP del tenant, `Business.config` o seeds.
