# Casos TDD — CHG-036

- `TDD-TC-160`: `buildWarehouseMovementsQuery({})` mantiene `ORDER BY m.id DESC LIMIT 500` por defecto; `buildWarehouseMovementsQuery({ export: '1' })` y `{ export: 'true' }` omiten `LIMIT 500`.
- `TDD-TC-161`: `buildWarehouseMovementsQuery({ fecha_desde: '2026-08-03', fecha_hasta: '2026-12-13' })` genera condiciones SQL parametrizadas para rango de fechas e ignora formatos inválidos (inyección o texto arbitrario).
- `TDD-TC-162`: `GET /api/almacen/movimientos?export=1&fecha_desde=2026-08-03&fecha_hasta=2026-11-30` ejecuta la consulta sin `LIMIT 500` y con los parámetros de fecha; sin `export=1` mantiene `LIMIT 500`.
- `TDD-TC-163`: `public/index.html` expone `#movement-filter-date-from` y `#movement-filter-date-to`, y `public/js/app.js` consulta `export=1` en `exportKardexToCSV`/`exportKardexToPDF`, envía `fecha_desde`/`fecha_hasta` y entrecomilla `precio_venta` en CSV.
