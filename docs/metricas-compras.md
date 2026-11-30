# Panel de métricas de compras

La cabecera del chat abre **Métricas** en `/metrics`. El tablero muestra monto con impuestos/descuentos, cantidad registrada y pulperías con compras; permite elegir el mes y ordenar por monto o cantidad. Usa el mismo JWT del chat. Su navegación muestra únicamente **Volver al chat**. Visitas permanece disponible en `/visits` y en la opción 8 del chat.

Los filtros anteriores no conservan cifras en pantalla mientras se carga una consulta nueva. Las peticiones se cancelan al cambiar filtros o salir. Una ruta denegada, un servidor caído y un mes sin compras se muestran como estados distintos.

**Requiere publicar el backend con `/metrics/purchases` y aplicar su migración 015 en DW_ISTMA académica.** No basta publicar solo el frontend. El fixture concentra compras en S08; las demás rutas pueden estar vacías. No se muestran datos inventados como resultados de producción.

La tabla tiene desplazamiento interno en móvil. Las cantidades provienen del historial académico, no equivalen a cajas o litros. Los registros no se presentan como facturas independientes. Se informa período, ruta y hora de consulta en Honduras.

Se agregaron cinco pruebas de filtros/estados HTTP. Se mantiene el pipeline de frontend y el E2E de cartera; el backend está fijado por SHA y su referencia debe actualizarse después del commit/push del backend, cuando exista un SHA real revisable.
