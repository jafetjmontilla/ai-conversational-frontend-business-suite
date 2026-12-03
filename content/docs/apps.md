# Suite de aplicaciones

La **Suite de aplicaciones** define qué módulos de producto tiene activos un negocio. Es ortogonal al RBAC: el rol responde “¿puede este usuario?”, la app responde “¿tiene este negocio la funcionalidad?”.

## Quién opera este nivel

- Instalar / desinstalar: `business_admin` o roles de sistema (`installBusinessApp` / `uninstallBusinessApp`).
- Usar módulos: cualquier miembro con `negocio:ver` / `negocio:editar` según la pantalla, **si** la app está `active`.

## Modelo de datos

```ts
Business.installedApps: BusinessInstalledApp[]

// app_id, status: active | suspended | uninstalled
// limits, installed_at, updated_at, uninstalled_at, billing_cycle_ends
```

- Solo `status === "active"` otorga capabilities y aparece en el menú.
- Uninstall es **soft** (`uninstalled` + `uninstalled_at`); no se borra el registro.
- Negocio nuevo: `installedApps: []` hasta instalar desde la Suite.

## Capabilities

Cada app declara qué desbloquea (`APP_CAPABILITIES`). Ejemplos conceptuales: `product.sellable`, `supplier.manage`, motores de agente, etc.

- Frontend: `lib/app-suite/capabilities.ts`, hook `useBusinessApps`, componente `FeatureGate`.
- Backend: `api-business-suite/src/lib/appSuite.ts` — **validar siempre** en mutations; la UI no basta.

## Reglas de UX

1. **Menú / sidebar**: ocultar ítems cuya app no esté instalada (`requiredAnyApps` en `businessNav.ts`).
2. **Formularios y controles**: mostrar siempre; si falta capability, deshabilitar + texto con apps necesarias + enlace a `/{businessId}/app-suite`.
3. **No mezclar** permisos de rol con apps en `DEFAULT_PERMISSIONS`.

## Sync en tiempo real

Tras install/uninstall:

- Local: `setQueryData` con la respuesta de la mutación (evitar `refetch` extra).
- Remoto (otro usuario / agente): evento Socket `business:updated` (`scope: 'apps'`) → `useBusinessRealtimeSync`.

Backend debe emitir `emitBusinessAppsUpdated` después de `save()`.

## Catálogo típico (ejemplos)

| App id (ejemplo) | Desbloquea |
|------------------|------------|
| `productos-servicios` | Catálogo / offerings |
| `facturacion-inventario` | Facturación interna |
| `gestion-proveedores` | Compras |
| `agente-atencion-cliente` | CSE, knowledge, tools |
| `agente-asistente-personal` | Memoria / PAE |
| `landing-page` / tienda | Sitio público / storefront |
| `siscav` | Módulo SISCAV |

Los ids exactos viven en `appSuiteApps.ts` / `appSuite.ts`; al añadir una app hay que actualizar **ambos** lados.

## Checklist al añadir funcionalidad gated

1. Definir capability en backend + frontend.
2. Mapear a app(s).
3. Registrar en catálogo UI si es nueva.
4. Nav con `requiredAnyApps` si tiene ruta.
5. `FeatureGate` o hint en formularios.
6. Assert en mutation GraphQL.
7. Probar sin app / con app / uninstall sin F5 / sync entre pestañas.
