# Decisión de arquitectura — CHG-036

No se requiere un ADR nuevo.

El cambio mantiene el modelo existente de `ADR-016` (operación de almacén sobre `almacen_movimientos`) y extiende `buildWarehouseMovementsQuery` con parámetros opcionales (`export`, `fecha_desde`, `fecha_hasta`) manteniendo `LIMIT 500` para la consulta interactiva en pantalla.
