# Semana 10: demostración académica de Istmania

Versión para presentar el producto con datos ficticios. Incluye doce opciones de consulta, registro de clientes y ventas, descuento de inventario central, comprobantes privados, métricas y reportes por rol.

## Documentación

- README reorganizado alrededor del producto actual.
- Manual ilustrado por rol con quince capturas.
- Presentación de once diapositivas y guion de cuatro pasos.
- Bitácora y [estado de entrega](../entrega-semana-10.md) con las verificaciones y limitaciones identificadas.

## Correcciones y validación

Se mejoró la presentación de las consultas comerciales y se separaron los importes proyectados y aprobados de las cotizaciones. La versión Vite 7.3.8 corrige el aviso crítico que detenía la auditoría del frontend. Los PR de documentación y corrección aprobaron los controles de CI antes de fusionarse.

## Límites de esta versión

El export actualizado procede de DW_ISTMA en Azure SQL: 35 tablas y 54 relaciones, con cantidades aproximadas y sin filas individuales. El CSV original y la comprobación de procedencia están en docs/evidencias/semana-10/. La extracción se realizó después de publicar la etiqueta inicial semana-10; esa etiqueta conserva el cierre anterior y esta actualización se registra en los commits posteriores. El inventario técnico conserva su fuente CI.

Sigue pendiente la auditoría universitaria. El monitor se recuperó y cerró su alerta durante la revisión del 19/12; los fallos anteriores quedan documentados en el estado de entrega.

Las cotizaciones, cobros y agenda se consultan sobre registros preparados. Esta edición no incorpora formularios para crearlos o aprobarlos. La integración empresarial requiere fuentes autorizadas, reglas reales y un piloto. Esta publicación identifica una versión académica y no declara completada la evaluación del curso.
