# Panel de métricas de compras

La cabecera del chat abre **Métricas** en `/metrics`. El tablero muestra monto con impuestos/descuentos, cantidad registrada y pulperías con compras; permite elegir el mes y ordenar por monto o cantidad. Usa el mismo JWT del chat. Su navegación muestra únicamente **Volver al chat**. Visitas permanece disponible en `/visits` y en la opción 8 del chat.

Los filtros anteriores no conservan cifras en pantalla mientras se carga una consulta nueva. Las peticiones se cancelan al cambiar filtros o salir. Una ruta denegada, un servidor caído y un mes sin compras se muestran como estados distintos.

**Requiere publicar el backend con `/metrics/purchases` y aplicar su migración 015 en DW_ISTMA académica.** No basta publicar solo el frontend. El fixture concentra compras en S08; las demás rutas pueden estar vacías. No se muestran datos inventados como resultados de producción.

La tabla tiene desplazamiento interno en móvil. Las cantidades provienen del historial académico, no equivalen a cajas o litros. Los registros no se presentan como facturas independientes. Se informa período, ruta y hora de consulta en Honduras.

Se agregaron cinco pruebas de filtros/estados HTTP. El pipeline usa el backend publicado d1d27a8d2dbab8ec841d03dd627541f87df6a1ac, prepara la vista 015 en el fixture y ejecuta la integración HTTP/JWT/SQL del backend. Playwright incluye el recorrido de métricas: login, S08, monto, cantidad, regreso al chat y logout. Las cuatro pruebas Playwright pasaron localmente; también se revisaron los tipos y la sintaxis YAML del workflow.

El 30/11/2026 el endpoint público pasó de 404 a 401 sin sesión y health respondió 200. El propietario confirmó la ejecución correcta de la migración 015 en Azure. Esto verifica la disponibilidad y conserva su confirmación de la migración; la consulta autenticada en producción aún debe comprobarse después de publicar el frontend. Los cambios del pipeline están pendientes del commit/push del propietario y de su ejecución remota.
