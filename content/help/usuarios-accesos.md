# Usuarios y accesos

Ruta: `/{negocio}/users`  
Permiso típico: administrador del negocio.

Desde aquí controlas **quién puede entrar a este negocio** y con qué rol.

## Roles dentro del negocio

| Rol | Uso habitual |
|-----|----------------|
| Administrador | Configura el negocio, usuarios, apps y canales |
| Editor | Trabaja el contenido (conocimiento, agente, etc.) |
| Visor | Solo consulta |

## Acciones habituales

1. **Invitar o añadir** a una persona con el rol adecuado.
2. **Cambiar el rol** si alguien pasa de editor a administrador (o al revés).
3. **Quitar acceso** cuando deje de colaborar con ese negocio.

## Buenas prácticas

- Da el mínimo rol necesario (principio de menor privilegio).
- Un visor no podrá editar canales ni conocimiento aunque vea el menú de solo lectura.
- Los usuarios de **plataforma** se gestionan en `/users`, no aquí.

## Si alguien no ve el menú que esperaba

1. Comprueba su rol en esta pantalla.
2. Comprueba que las apps necesarias estén instaladas (*Suite de aplicaciones*).
3. Pídele que cierre sesión y vuelva a entrar si acabas de cambiarle el rol.
