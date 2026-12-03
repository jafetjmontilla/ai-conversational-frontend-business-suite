# Panel de plataforma

Estas pantallas aparecen cuando trabajas en el **ámbito sistema** (sin un negocio concreto seleccionado). Las usan cuentas de administración de la plataforma.

## Dashboard

Ruta: `/dashboard`

Vista de entrada tras iniciar sesión como usuario de sistema. Desde aquí puedes ir a negocios, usuarios o a la ayuda.

## Negocios

Ruta: `/businesses`

- Ver el listado de negocios (tenants) de la plataforma.
- Crear un negocio nuevo.
- Abrir uno existente para administrarlo (pasarás al menú de ese negocio).

Consejo: al crear un negocio, anota el identificador (slug): es el que verás en la URL (`/ese-slug/...`).

## Usuarios

Ruta: `/users`

- Gestionar usuarios de la plataforma.
- Asignar roles de sistema (administrador, operador, solo lectura).

No confundas estos usuarios con los **miembros de un negocio** (esos se gestionan dentro de cada negocio en *Usuarios y accesos*).

## Ayuda

Ruta: `/help`

Las mismas guías de uso, filtradas según tu rol. Si también ves **Docs técnicas**, estás en modo desarrollo.
