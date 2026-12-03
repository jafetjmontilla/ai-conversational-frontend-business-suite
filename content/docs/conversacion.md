# Roles de conversación

Los roles **`customer`**, **`staff`** y **`admin`** describen al interlocutor del agente en un turno. **No** son los roles Suite (`system_*` / `business_*`).

Sirven para filtrar conocimiento, tools y políticas del agente según el contexto de la persona que escribe (cliente final, personal interno, administrador de marca en el canal, etc.).

## Quién “gestiona” este nivel

- Quien configura knowledge sources y perfiles CSE/PAE asigna ACLs por estos roles.
- El runtime (webhook + worker + RAG) aplica el rol en cada mensaje.
- Operadores Suite leen esta doc para no confundir RBAC de administración con ACL del agente.

## Origen del rol

- Webhook genérico: `body.role` o default `'customer'`.
- Identificadores de conversación pueden embeber el rol, p. ej.  
  `gw-{uid}-{businessId}-{scope?}-{role}`.
- Perfiles CSE: `externalRole` alineado a estos valores.
- Políticas PAE (skills de marca, etc.) pueden tratar conjuntos como `owner` / `admin` / `staff` / `manager` en gates de administración de skills — distinto del enum Suite, pero en la misma familia “quién habla con el agente”.

## Efectos en el pipeline

| Capa | Efecto del rol |
|------|----------------|
| Knowledge-RAG | Filtra documentos/fuentes permitidas para ese rol (post-búsqueda por metadata). |
| CSE | Tools y tono según perfil/`externalRole`. |
| PAE | Skills, subagentes y políticas de autonomía pueden depender del rol/usuario. |
| Memoria | Hechos/preferencias pueden estar namespaced por `businessId` + `userKey` + `role`. |

## Configuración recomendada

1. Marcar cada fuente de conocimiento con los roles que pueden usarla.
2. No poner datos sensibles de staff en fuentes visibles a `customer`.
3. Probar el mismo prompt con distintos roles (canal de prueba o conversationId distinto).
4. Separar mentalmente: “¿puede editar el negocio en Suite?” vs “¿qué puede preguntarle al agente este interlocutor?”.

## Errores comunes

- Asignar `business_admin` pensando que el agente lo verá como `admin` de conversación — **no** se traduce solo.
- Dejar todas las fuentes abiertas a `customer` “para que funcione”.
- Reutilizar conversationIds entre roles distintos y mezclar memorias o ACLs.

## Relación con Suite

Los miembros Suite administran estas reglas desde pantallas de conocimiento, perfiles y PAE. El usuario final del canal no necesita cuenta Suite; solo el rol de conversación que el integrador envía o el default del canal.
