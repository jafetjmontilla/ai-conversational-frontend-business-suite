# Asistente de atención (CSE)

Grupo de menú: **Asistente IA**  
App habitual: *Agente de atención al cliente*.

Estas pantallas configuran cómo atiende el agente a clientes en los canales.

## Comportamiento

Ruta: `/{negocio}/ai/behavior`

Define tono, idioma e instrucciones generales. Es la “personalidad” que verán los usuarios del canal.

1. Abre **Comportamiento**.
2. Ajusta las instrucciones.
3. Guarda y prueba un mensaje real o de prueba.

## Conocimiento

Ruta base: `/{negocio}/knowledge/...`

Aquí cargas y organizas lo que el agente puede usar para responder: protocolos, FAQs, políticas, glosario, documentos, etc.

- Entra por **Conocimiento** en el menú.
- Elige el tipo (pestaña o subruta).
- Crea o edita entradas; indica para qué roles de interlocutor aplican cuando el formulario lo permita (cliente, personal, admin del canal).

**Auditoría conocimiento** (`/{negocio}/ai/audit`) te ayuda a revisar cobertura o huecos.

## Perfiles

Ruta: `/{negocio}/ai/profiles`

Perfiles de atención: distintos “modos” o roles externos del agente. Útil si el mismo negocio atiende públicos distintos.

## Herramientas

Ruta: `/{negocio}/ai/tools`

Lista y configuración de herramientas que el agente puede invocar (integraciones / MCP del tenant). Activa solo lo necesario y documenta para tu equipo qué hace cada una.

## SISCAV

Si tienes la app SISCAV, verás una entrada propia bajo Asistente IA. Sigue las instrucciones de esa pantalla para el flujo específico.

## Orden recomendado de puesta en marcha

1. Instalar la app de atención.
2. Comportamiento.
3. Conocimiento básico (FAQ / protocolos).
4. Canal de prueba.
5. Perfiles y herramientas avanzadas.
