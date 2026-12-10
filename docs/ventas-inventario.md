# Inventario al registrar ventas

10/12/2026. Las ventas salen de la bodega central compartida, según la elección
del propietario. La pantalla muestra sus existencias y el mínimo configurado
al escoger un producto, con aviso cuando la venta deja inventario bajo o agotado.
Las cantidades cero, fraccionarias, excesivas y los productos sin inventario
no permiten una venta normal. El backend revalida siempre el saldo en SQL.

Una falta de stock concurrente muestra el error y recarga las existencias sin
borrar el formulario. Actualizar existencias permite refrescar antes de vender.
Si hubo un fallo de red con resultado incierto, Confirmar guardado conserva la
misma solicitud y puede recuperar la venta aunque el saldo ahora sea cero.
La confirmación muestra el saldo después de esa venta, no un saldo en vivo.

Los reportes comerciales y el recibo conservan los importes y unidades de la
venta guardada. El stock del chatbot lee las mismas existencias: su total suma
central y ruta, mientras este formulario vende solo de central. Los registros
anteriores no se descuentan retrospectivamente. No se generan deudas de cartera.

Preparación: aplicar `024_ventas_inventario.sql` del backend a DW_ISTMA académica,
publicar primero ese backend y fijar su commit en `scripts/ci/backend-ref`.
Después regenerar el export de la base CI y publicar el frontend.
No publicar el PR del frontend con la referencia anterior: no contiene la 024.

Validación: unitarias del formulario, integración HTTP/SQL de inventario y
`test/e2e/10-sale-inventory.spec.ts` con datos ficticios. Prueba exceso de unidades,
aviso por mínimo, venta con descuento y rechazo de un saldo que cambió mientras
el formulario estaba abierto. Las cantidades altas de bootstrap son solo CI.
