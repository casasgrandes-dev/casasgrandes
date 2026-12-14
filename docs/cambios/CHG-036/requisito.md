# Requisito — CHG-036

- **ID:** `PRD-FR-071`
- **Objetivo asociado:** `OBJ-022`

## Alcance incluido

1. Mantener en `GET /api/almacen/movimientos` el tope de `LIMIT 500` para la vista en pantalla cuando no se solicita exportación, preservando la agilidad de renderizado.
2. Soportar `export=1` (o `export=true`) en `buildWarehouseMovementsQuery` y `GET /api/almacen/movimientos` para omitir `LIMIT 500` y devolver todos los movimientos ordenados por `m.id DESC`.
3. Soportar filtros opcionales `fecha_desde` y `fecha_hasta` (`YYYY-MM-DD`) en `buildWarehouseMovementsQuery`, `GET /api/almacen/movimientos` y en la UI del Kardex (`movement-filter-date-from` y `movement-filter-date-to`).
4. Actualizar `exportKardexToCSV` y `exportKardexToPDF` en `public/js/app.js` para consultar `GET /api/almacen/movimientos` con `export=1` y los filtros activos, y entrecomillar `precio_venta` en el CSV.

## Fuera de alcance

- Paginación por cursor en la tabla visual del Kardex.
- Cambios de esquema de base de datos o nuevas columnas en `almacen_movimientos`.
- Generación de archivos `.xlsx` binarios en servidor (se mantiene CSV con BOM UTF-8 compatible con Excel).
