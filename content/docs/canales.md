# Canales de mensajería

Los **canales** son los puntos de entrada de mensajes hacia un negocio. Pertenecen al tenant y el tráfico se encola en el Redis de la **flota** asignada a ese negocio.

## Quién opera este nivel

Editores / admins del negocio con `negocio:editar` (y roles de sistema equivalentes). UI: `/{businessId}/channels`.

## Tipos habituales

| Tipo | Identificadores típicos | Conversation id |
|------|-------------------------|-----------------|
| WhatsApp Cloud | `phoneNumberId`, tokens Meta | `wh-{from}-{to}` |
| Baileys / sesión | `sessionId` u equivalentes | según implementación del canal |
| Webhook genérico | payload genérico + `businessId` | `gw-{uid}-{businessId}-{scope?}-{role}` |

El endpoint unificado de webhooks detecta WhatsApp cuando `body.object === 'whatsapp_business_account'`; en otro caso trata el payload como genérico.

## Qué se configura en el negocio

`Business.channels[]` (control plane), por ejemplo:

- Tipo de canal y motor de agente asociado (`agentEngine`)
- Credenciales / ids externos (`phoneNumberId`, etc.)
- Mapeo a la flota vía runtime del negocio + router de webhooks

Al cambiar canales hay que **sincronizar snapshot** a la flota para que worker y enrutado vean la config actual.

## Flujo de mensaje

```
Cliente (WhatsApp / app / embed)
  → Webhooks (control plane)
  → fleetRouter → cola Redis de la flota
  → Worker (BullMQ)
  → Knowledge-RAG + Gemini / PAE
  → Respuesta (Cloud API o callbackUrl)
```

## Roles en el payload

En webhooks genéricos el rol de conversación suele venir en el body (`role`) y, si falta, default `customer`. Ese rol **no** es el RBAC de Suite; condiciona knowledge y tools en el turno. Ver documentación de Roles de conversación.

## Apps y motores

Algunos canales exigen apps de agente instaladas (`agente-atencion-cliente`, `agente-asistente-personal`, …). El backend puede validar `assertAgentEngineAppInstalled` al configurar el canal.

## Operación y troubleshooting

1. ¿El `phoneNumberId` / sesión apunta al negocio correcto?
2. ¿`Business.runtime.fleetId` es el esperado?
3. ¿El mapa `FLEET_ROUTING_MAP_JSON` encola a ese Redis?
4. ¿Hay snapshot fresco tras el último cambio de canal?
5. Health: webhook, worker y RAG de la flota.

No reenviar a otra flota “por si acaso”: el router debe fallar cerrado.
