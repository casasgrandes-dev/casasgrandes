# Plan y tareas — CHG-036

1. Crear paquete `docs/cambios/CHG-036/` y registrar `CHG-036` en `docs/09-registro-cambios.md`.
2. Agregar `features/chg036_kardex_export_completo.feature` y `features/step_definitions/chg036.steps.js` (`BDD-SC-145..147`).
3. Agregar `test/chg036_kardex_export_completo.test.js` (`TDD-TC-160..163`) y verificar que fallen antes de implementar.
4. Implementar soporte de `export=1` y filtros `fecha_desde`/`fecha_hasta` en `utils/almacen.js` (`buildWarehouseMovementsQuery`).
5. Agregar inputs de fecha en `public/index.html` y actualizar `public/js/app.js` (`buildWarehouseMovementsParams`, `loadWarehouseMovements`, `exportKardexToCSV`, `exportKardexToPDF` y escape CSV de `precio_venta`).
6. Ejecutar `npm run lint`, `npm run test:unit`, `npm run test:bdd`, `npm run test:contract` y `npm run test:coverage`.
7. Confirmar todo en verde y abrir Pull Request.
