# Canales de mensajería

Ruta: `/{negocio}/channels`  
Permiso típico: editar negocio.

Los canales conectan la mensajería externa (WhatsApp, webhooks, etc.) con el asistente de tu negocio.

## Qué haces en esta pantalla

1. Revisa los canales ya configurados.
2. Añade o edita un canal (tipo, identificadores, motor del agente).
3. Guarda y comprueba que el estado sea el esperado.

Los nombres exactos de campos dependen del tipo de canal (por ejemplo un ID de número de WhatsApp).

## Antes de probar con clientes reales

1. Ten instalada la app de agente que corresponda (*atención al cliente* y/o *asistente personal*).
2. Configura el canal aquí.
3. Envía un mensaje de prueba desde el canal real o de staging.
4. Si no hay respuesta, revisa **Logs y auditoría** y que el canal esté activo.

## Relación con el asistente

El canal solo **trae y entrega** mensajes. El tono, el conocimiento y las herramientas se configuran en las pantallas de **Asistente IA**.
