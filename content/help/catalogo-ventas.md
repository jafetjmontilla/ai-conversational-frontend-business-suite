# Catálogo, inventario y ventas

Grupo de menú: **Catálogo y ventas**. Cada ítem exige su app instalada.

## Productos y servicios

Ruta: `/{negocio}/offerings/products` (pestañas: Productos, Servicios, Categorías, Atributos, Modificadores)

App: *Productos y servicios*.

1. Usa las pestañas superiores para moverte entre productos, servicios y la configuración del catálogo.
2. Crea categorías si las usas (panel derecho o botón Nueva).
3. Alta de productos o servicios: en Productos el panel derecho edita al seleccionar una fila; en Servicios abre la ficha completa.
4. Completa atributos / variantes / modificadores cuando el negocio los necesite.
5. Si tienes permiso de edición, **Importar con IA** (arriba a la derecha) ayuda a cargar catálogo rápido.

Si un campo de “vendible” u otra opción está deshabilitado, la ayuda en pantalla te indica qué app instalar.

## Inventario

Ruta: `/{negocio}/inventory/stock`

Apps: productos/servicios y/o gestión de insumos.

- Consulta stock.
- Filtra por bajo stock si el listado lo permite.
- Revisa movimientos en la subsección correspondiente.

## Facturación interna

Ruta: `/{negocio}/billing/facturas`

App: *Facturación e inventario* (según catálogo).

Emite y consulta facturas, pedidos y pagos desde las subrutas del menú de facturación. La configuración de facturación tiene su propia pantalla bajo el mismo grupo.

## Compras

Ruta: `/{negocio}/purchasing/suppliers`

App: *Gestión de proveedores*.

Alta de proveedores y pedidos de compra. Sigue el flujo *proveedor → pedido → recepción* según las pantallas disponibles.

## Si no ves el grupo completo

1. Suite de aplicaciones → instala el módulo.
2. Recarga el menú (debería actualizarse solo).
3. Confirma que tu rol puede ver el negocio.
