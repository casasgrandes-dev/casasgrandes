# Registro de decisiones — CHG-036

- **Decisión:** Separar la consulta interactiva (`LIMIT 500` por defecto) de la exportación completa (`export=1` sin `LIMIT`), y agregar filtros `fecha_desde` / `fecha_hasta` (`YYYY-MM-DD`) reutilizables tanto en pantalla como en exportación.
- **Justificación:** Quitar el `LIMIT 500` globalmente degradaría el renderizado de la tabla HTML en navegador cuando el historial crezca; parametrizar `export=1` resuelve la exportación completa sin impactar el rendimiento de la vista ni cambiar el esquema de base de datos.
- **Escape CSV:** Entrecomillar `precio_venta` en `exportKardexToCSV` evita que separadores de miles (`1,200.00`) desfasen columnas al abrir en Excel.
