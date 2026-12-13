# language: es
Característica: Exportación completa del Kardex de Almacén y filtro por fechas CHG-036

  Escenario: BDD-SC-145 Consulta normal del Kardex mantiene límite de 500 movimientos
    Dado un usuario autenticado con rol "Almacen" para CHG-036
    Cuando consulta GET /api/almacen/movimientos sin parámetro export en CHG-036
    Entonces la respuesta tiene código 200 en CHG-036
    Y la consulta SQL ejecutada incluye "LIMIT 500" en CHG-036

  Escenario: BDD-SC-146 Exportación del Kardex omite límite de 500 movimientos
    Dado un usuario autenticado con rol "Almacen" para CHG-036
    Cuando consulta GET /api/almacen/movimientos?export=1 en CHG-036
    Entonces la respuesta tiene código 200 en CHG-036
    Y la consulta SQL ejecutada no incluye "LIMIT 500" en CHG-036
    Y la respuesta devuelve los 550 movimientos históricos en CHG-036

  Escenario: BDD-SC-147 Filtro por rango de fechas en Kardex y exportación
    Dado un usuario autenticado con rol "Administrador" para CHG-036
    Cuando consulta GET /api/almacen/movimientos?export=1&fecha_desde=2026-08-03&fecha_hasta=2026-11-30 en CHG-036
    Entonces la respuesta tiene código 200 en CHG-036
    Y la consulta SQL ejecutada filtra por fecha_desde "2026-08-03" y fecha_hasta "2026-11-30" en CHG-036
