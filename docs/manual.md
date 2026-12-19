# Manual de usuario de Istmania
## Edición ilustrada para demostración académica
Actualizado: 16 de diciembre de 2026. Autor: Allan Mauricio Flores Javier.

Esta guía actualiza el manual anterior con las doce opciones del chatbot, el registro de ventas, los comprobantes, las métricas y las herramientas de cada rol. Se utiliza desde una computadora o desde Istmania instalada en un teléfono.

## Propósito de la demostración
El sistema permite consultar información comercial y completar operaciones de prueba con datos ficticios. Los clientes, documentos, descuentos y existencias de esta edición pertenecen a una réplica académica. Una venta registrada aquí no es una operación comercial de la empresa.

Aplicación: https://frontend-chatbot-alpha-six.vercel.app/login

## Elegí la guía de tu rol
| Rol | Qué puede hacer |
| --- | --- |
| Vendedor | Consultar su ruta, registrar ventas y clientes, adjuntar comprobantes y consultar métricas. |
| Supervisor | Consultar información y métricas de su ruta. Su función es de seguimiento y consulta. |
| Administrador | Administrar usuarios, consultar el panel, exportar resultados y revisar auditoría; las operaciones comerciales respetan sus permisos y la ruta aplicable. |

El servidor comprueba los permisos. Cambiar una URL o escribir otra ruta no concede acceso. Las credenciales de demostración se entregan por un medio privado; este manual no contiene contraseñas.

## Contenido
1. Acceso, instalación y navegación.
2. Las doce opciones comerciales.
3. Registrar una venta y adjuntar su recibo.
4. Métricas, clientes, ubicación y avisos.
5. Supervisor, administrador y auditoría.
6. Recorrido de uso, ayuda y recomendaciones.

## Alcance actual
Cotizaciones, cobros y agenda de visitas permiten consultar registros preparados. Esta versión no incorpora formularios para crear o aprobar cotizaciones, registrar cobros o programar y confirmar visitas. El lector de códigos de barras y la lectura de documentos por OCR quedan fuera de esta demostración.

---

# Acceso, instalación y navegación
## Iniciar sesión
1. Abrí la aplicación y comprobá que tenés conexión a internet.
2. Escribí el usuario o correo y la contraseña de la cuenta de demostración.
3. Pulsá Entrar. Podés mostrar la contraseña con el icono del campo para revisar la escritura.
4. Esperá a que aparezca el chat y su menú. La primera carga del servidor puede tardar más.
5. Si falla, revisá credenciales, conexión y disponibilidad. No repitas el envío mientras está cargando.

## Instalar en el teléfono
En un navegador compatible, abrí la aplicación y usá Instalar Istmania o la opción de instalación del navegador. Luego abrila desde el icono de la pantalla de inicio.

La instalación y recepción de avisos se probaron físicamente en Android. Se conserva la guía de instalación para iPhone, pero no se acredita una prueba física en ese dispositivo.

## Usar el chat
Escribí menu para comenzar una consulta desde el menú principal. Enviá cada respuesta por separado: primero la opción, después el cliente, producto, documento o período que solicite el sistema.

Usá atrás para regresar y más o siguientes cuando el resultado ofrezca otra página. Respetá las instrucciones de la consulta actual: un número puede ser una opción o una selección de cliente según el paso.

El cuadro de escritura admite hasta 300 caracteres. En PC, Enter envía y Shift+Enter agrega una línea. En el celular también podés pulsar Enviar.

## Leer las nuevas tarjetas
Las listas separan clientes y productos. Las cotizaciones distinguen el estado pendiente del aprobado; los importes muestran su concepto. Ver condiciones de la promoción e Información de la consulta permiten abrir el detalle completo. El total proyectado y el total aprobado son valores distintos.

## Menú y cierre de sesión
El botón Menú abre las pantallas autorizadas para tu cuenta. Para terminar, seleccioná Cerrar sesión y esperá el regreso al acceso antes de entregar el dispositivo a otra persona.

## Sin conexión
La aplicación previamente cargada puede abrir su estructura y la ayuda disponible en caché. Iniciar sesión, registrar ventas, adjuntar comprobantes, consultar cifras actualizadas y descargar reportes requieren internet. No se guardan ventas pendientes para enviarlas automáticamente al reconectar.

---

# Acceder y encontrar las funciones

Ejemplos del entorno local con datos ficticios. Las capturas muestran los controles de la aplicación; sus fechas, números y cuentas son de prueba.

![Escribí tu usuario o correo y contraseña; pulsá Entrar. El icono del ojo permite revisar la escritura.](assets/manual-demo/01-acceso.png)

Figura 1. Escribí tu usuario o correo y contraseña; pulsá Entrar. El icono del ojo permite revisar la escritura.

![En Menú, elegí Registrar venta, Mis ventas, Crear cliente o Métricas. Cerrar sesión aparece al pie del menú completo.](assets/manual-demo/02-menu.png)

Figura 2. En Menú, elegí Registrar venta, Mis ventas, Crear cliente o Métricas. Cerrar sesión aparece al pie del menú completo.

---

# Las doce opciones comerciales
Antes de cada prueba, escribí menu. Los ejemplos de documentos S01 requieren una cuenta con acceso a esa ruta. Si no hay registros para un filtro, probá un período con datos; un resultado vacío no representa por sí solo un error.

| Opción | Qué consultar o mostrar |
| --- | --- |
| 1. Stock | Producto PT990000001. Revisá el total y el detalle por bodega. |
| 2. Pedidos | Pedido 0001001. Identificá productos, cantidades y unidades. |
| 3. Ventas | Seleccioná la consulta por producto, PT990000001 y noviembre de 2026 cuando solicite el período. |
| 4. Proyección | Seleccioná el producto PT990000001 y noviembre de 2026. La proyección es la registrada en la fuente de demostración. |
| 5. Notas de crédito | Abrí la lista de clientes. Cada tarjeta muestra cliente, código, cantidad de notas y total. |
| 6. Promociones | Revisá los productos disponibles, abrí condiciones y seguí la selección para consultar stock o preparar un mensaje. |
| 7. Cartera | Consultá saldo, facturas vencidas, próximas a vencer, atraso, ranking y total de la ruta. El submenú 7 muestra el total pendiente. |
| 8. Ruta y visitas | Consultá programados, visitados, pendientes, última visita, sin venta, clientes sin visita, motivos y cumplimiento. Para la semilla usá 14/12/2026. |
| 9. Sugerencias | Indicá un cliente autorizado, por ejemplo CLI-001 en S01. Revisá promociones sugeridas, vigencia y stock reportado. |
| 10. Historial | Indicá CLI-001 y elegí última compra o productos comprados. Para el período de prueba usá noviembre de 2026. |
| 11. Cotizaciones | Consultá CT12-S01-01 y CT12-S01-02 para comparar pendiente y aprobada, ahorro solicitado y totales. |
| 12. Cobros | Consultá RC12-S01-01 y sus facturas asociadas. Cada tarjeta conserva monto aplicado y saldo actual de la factura. |

## Fechas y fuentes
Las cifras corresponden a la ruta, período y permisos de la cuenta. La fecha Consultado indica cuándo se hizo la consulta, no cuándo se sincronizó la fuente. Un stock reportado puede cambiar; revisalo antes de registrar una venta.

Los documentos F12, CT12 y RC12 fueron preparados para pruebas. No son facturas fiscales emitidas por Istmania y no se presenta un recibo de venta como recibo de cobro.

---

# Leer promociones y saldos

Las tarjetas conservan las cifras y reducen el texto visible. No sumes estos saldos como si fueran categorías independientes.

![Cada producto aparece por separado. Pulsá Ver condiciones de la promoción para abrir el detalle y seguí las instrucciones del chat.](assets/manual-demo/opcion-6.png)

Figura 3. Cada producto aparece por separado. Pulsá Ver condiciones de la promoción para abrir el detalle y seguí las instrucciones del chat.

![Revisá por separado el saldo pendiente, el vencido y el que vence en siete días. Información de la consulta muestra el contexto completo.](assets/manual-demo/opcion-7.png)

Figura 4. Revisá por separado el saldo pendiente, el vencido y el que vence en siete días. Información de la consulta muestra el contexto completo.

---

# Distinguir una cotización pendiente y aprobada

El cliente, el documento, el estado y los conceptos monetarios deben identificarse antes de interpretar el resultado.

![PENDIENTE aparece en amarillo. El total proyectado es una estimación; el total aprobado aún dice Pendiente de aprobación.](assets/manual-demo/opcion-11-pendiente.png)

Figura 5. PENDIENTE aparece en amarillo. El total proyectado es una estimación; el total aprobado aún dice Pendiente de aprobación.

![APROBADA aparece en verde. En este ejemplo el total proyectado es L 570.00 y el aprobado es L 582.00; corresponden a descuentos diferentes.](assets/manual-demo/opcion-11-aprobada.png)

Figura 6. APROBADA aparece en verde. En este ejemplo el total proyectado es L 570.00 y el aprobado es L 582.00; corresponden a descuentos diferentes.

---

# Consultar un cobro aplicado a facturas

Usá la opción 12 y elegí las facturas asociadas al recibo RC12-S01-01 con una cuenta autorizada para S01.

![El mismo recibo tiene dos aplicaciones. Cada tarjeta identifica la factura, el monto aplicado y el saldo que conserva. Este es un recibo de cobro de prueba, distinto al recibo descargado al registrar una venta.](assets/manual-demo/opcion-12.png)

Figura 7. El mismo recibo tiene dos aplicaciones. Cada tarjeta identifica la factura, el monto aplicado y el saldo que conserva. Este es un recibo de cobro de prueba, distinto al recibo descargado al registrar una venta.

---

# Registrar una venta y adjuntar su recibo
Guía para vendedor. El administrador utiliza las operaciones comerciales conforme a la ruta y permisos aplicables. El supervisor no registra ventas.

## Registrar la venta
1. Abrí Menú y seleccioná Registrar venta.
2. Revisá la ruta asignada y la fecha que muestra la pantalla.
3. Seleccioná una pulpería de la ruta y un producto activo.
4. Indicá unidades enteras y un precio mayor que cero, con hasta dos decimales.
5. Revisá existencias y el total. Pulsá Actualizar existencias si necesitás volver a consultar el saldo.
6. Pulsá Guardar venta una vez y esperá Venta registrada correctamente.
7. Conservá el número del registro y revisá las existencias restantes.

La venta descuenta unidades de la bodega central. Si la cantidad supera el stock disponible, el servidor debe rechazarla. Si el saldo queda en el mínimo configurado o por debajo, se muestra inventario bajo; el aviso no significa necesariamente que falló la venta.

No se agregan impuestos ni descuentos al total de este formulario. La venta de demostración actualiza ventas, métricas e inventario; no crea automáticamente una deuda en cartera.

## Descargar y adjuntar el recibo
1. Después de guardar, pulsá Descargar recibo. Se genera una imagen PNG de demostración.
2. Pulsá Adjuntar comprobante o abrí Menú y Mis ventas.
3. Elegí el mes de la venta y pulsá Consultar. Identificá el registro por número, cliente y producto.
4. Pulsá Adjuntar imagen en esa venta y seleccioná el recibo descargado u otra imagen ficticia válida.
5. Se admite PNG o JPG, hasta 2 MB y 4096 por 4096 píxeles.
6. Pulsá Guardar comprobante y esperá la confirmación.
7. Comprobá que aparece Descargar PNG y abrí el archivo para verificarlo.

Se guarda un comprobante por venta y se descarga como PNG. El vendedor consulta sus propias ventas; los archivos requieren sesión y permisos, sin enlaces públicos. En una tabla móvil, desplazate horizontalmente si las acciones quedan fuera de la vista.

## Verificar la operación
Después de guardar, revisá el cambio de inventario y el número de la venta. Descargá el recibo, adjuntalo al mismo registro y verificá su descarga. El administrador puede localizar el evento correspondiente en auditoría.

---

# Completar los datos de una venta

Menú > Registrar venta. Las cantidades y existencias de esta imagen son ejemplos de la prueba; al operar verificá la cantidad disponible.

![Detalle del formulario: pulpería, producto, existencias, unidades, precio y total. Revisá estos datos antes de pulsar Guardar venta.](assets/manual-demo/03-formulario-venta.png)

Figura 8. Detalle del formulario: pulpería, producto, existencias, unidades, precio y total. Revisá estos datos antes de pulsar Guardar venta.

---

# Confirmar la venta y descargar su recibo

Conservá el número de registro: lo usarás para adjuntar el archivo y encontrar luego el evento en auditoría.

![Venta registrada correctamente confirma el guardado. Revisá el número, las existencias restantes y las acciones Descargar recibo y Adjuntar comprobante.](assets/manual-demo/04-venta-guardada.png)

Figura 9. Venta registrada correctamente confirma el guardado. Revisá el número, las existencias restantes y las acciones Descargar recibo y Adjuntar comprobante.

---

# Adjuntar y recuperar el comprobante

Menú > Mis ventas. Seleccioná el mes correcto e identificá la venta antes de adjuntar el recibo descargado. Máximo 2 MB y 4096 por 4096 píxeles.

![En la venta seleccionada, elegí el archivo PNG o JPG. Luego pulsá Guardar comprobante; el botón se habilita cuando hay un archivo válido.](assets/manual-demo/05-adjuntar-recibo.png)

Figura 10. En la venta seleccionada, elegí el archivo PNG o JPG. Luego pulsá Guardar comprobante; el botón se habilita cuando hay un archivo válido.

![Después del guardado aparece Descargar PNG. Usá ese botón y abrí la imagen para comprobar que pertenece a la venta indicada.](assets/manual-demo/06-comprobante-guardado.png)

Figura 11. Después del guardado aparece Descargar PNG. Usá ese botón y abrí la imagen para comprobar que pertenece a la venta indicada.

---

# Métricas, clientes, ubicación y avisos
## Consultar métricas
1. Abrí Menú y Métricas.
2. Elegí Pulperías que más compran o Producto más vendido.
3. Seleccioná el mes y el criterio de orden disponible. El administrador puede consultar todas las rutas o una seleccionada.
4. Pulsá Consultar y esperá los resultados. En celular, las pulperías se presentan en tarjetas.
5. Revisá nombres, códigos, cantidades y montos según el reporte. Para verificar una venta nueva, usá su mes de registro.
6. Pulsá Descargar PDF para exportar el resultado consultado.

El panel del administrador ofrece además un resumen de ventas web, unidades, embudo y exportación CSV. No se deben comparar períodos o rutas diferentes como si fueran el mismo resultado.

## Crear un cliente con ubicación opcional
El vendedor o administrador autorizado abre Menú y Crear cliente, completa los datos del formulario y revisa la ruta. El código del cliente se genera al guardar.

Si desea guardar la ubicación, debe tomarla estando en el lugar del cliente, permitir el acceso solicitado por el navegador y revisar o ajustar latitud y longitud antes de guardar. Si se captura desde otro lugar, ese punto no representa al cliente. La ubicación es opcional.

El enlace Revisar punto en Google Maps abre el mapa externo con las coordenadas. Los clientes que no tengan ubicación no mostrarán un punto registrado. La función no hace seguimiento continuo de personas.

## Activar avisos de venta
1. En Registrar venta, pulsá Activar avisos y permití las notificaciones del dispositivo.
2. Pulsá Enviar prueba y revisá la barra de notificaciones del teléfono.
3. Registrá una venta ficticia nueva y comprobá la recepción del aviso.
4. Tocá el aviso para abrir la pantalla correspondiente; puede pedir iniciar sesión.
5. Usá Desactivar si no querés continuar recibiendo avisos. Tras cerrar y volver a iniciar sesión puede ser necesario activar el dispositivo nuevamente.

El aviso corresponde a tus propias ventas y a una suscripción activa. Puede tardar unos segundos o más por el procesamiento del servidor, la conexión o los ajustes del teléfono. No se garantiza entrega inmediata.

Si no llega, revisá permiso del sitio o aplicación, conexión, modo No molestar y ahorro de batería. La ausencia del aviso no demuestra por sí sola que la venta haya fallado: comprobá el registro en Mis ventas antes de repetirla.

---

# Filtrar las métricas y exportar el resultado

Menú > Métricas. La cuenta del ejemplo consulta una ruta de prueba. En Android las pulperías se muestran en tarjetas; en PC se conserva la tabla.

![Elegí el tipo de métrica, mes y orden. Pulsá Consultar y revisá el resultado antes de usar Descargar PDF.](assets/manual-demo/08-metricas-pulperias.png)

Figura 12. Elegí el tipo de métrica, mes y orden. Pulsá Consultar y revisá el resultado antes de usar Descargar PDF.

---

# Ver el producto más vendido

Alterná entre Pulperías que más compran y Producto más vendido. El PDF corresponde al resultado consultado.

![La vista Producto más vendido muestra el líder del período y los datos del reporte. Para comprobar una venta nueva, consultá su mes de registro.](assets/manual-demo/07-productos-vendidos.png)

Figura 13. La vista Producto más vendido muestra el líder del período y los datos del reporte. Para comprobar una venta nueva, consultá su mes de registro.

---

# Seguimiento y administración por rol
## Supervisor
El supervisor puede utilizar las consultas comerciales autorizadas y las métricas de su ruta. Puede revisar cartera, productos, clientes, visitas confirmadas, cotizaciones y cobros disponibles como consultas.

Al iniciar sesión como supervisor, consultá la ruta asignada y el período requerido. Este rol no puede registrar ventas, crear clientes, administrar usuarios ni abrir la auditoría del administrador. Cambiar la dirección de la página no concede acceso a otra ruta.

## Administrador
Abrí Menú y Panel de administración. Seleccioná mes y ruta para revisar monto vendido, ventas registradas desde la web, unidades y embudo. Descargá CSV si necesitás exportar la consulta. Ese panel es distinto al PDF de métricas.

En Usuarios podés gestionar las cuentas según las acciones habilitadas: crear, editar y revisar rol, estado y ruta. Antes de modificar una cuenta, verificá su identidad. Comprobá que el rol y la ruta asignados correspondan a las responsabilidades de cada usuario.

Las consultas globales del administrador no significan que todas las pantallas de escritura o comprobantes permitan operar sobre cualquier ruta. Cada operación conserva las validaciones de su servidor.

## Auditoría comercial
1. Abrí Menú y Auditoría con la cuenta administradora.
2. Elegí Mes del registro, Acción y Ruta.
3. Pulsá Consultar y localizá una venta o un comprobante de la demostración.
4. Revisá fecha, hora de Honduras, acción, identificador de cuenta, ruta, registro y detalle.
5. Usá Ver registros anteriores si necesitás otra página.

La pantalla permite consultar quién creó un cliente, registró una venta o adjuntó un comprobante. No permite modificar ni eliminar la bitácora. Las operaciones históricas anteriores a la habilitación de auditoría no se acreditan como eventos nuevos.

## Diferencias que conviene explicar
El recibo descargado de una venta sirve como comprobante de esa venta. El recibo RC12 consultado en Cobros representa un pago aplicado a facturas de prueba. Son registros diferentes.

Una cotización pendiente puede mostrar un total proyectado sin contar con aprobación. En la aprobada, el total aprobado puede ser diferente porque el descuento aprobado no tiene que coincidir con el solicitado.

---

# Revisar el panel del administrador

Menú > Panel de administración. Esta pantalla requiere administrador. El CSV del panel y el PDF de métricas son exportaciones diferentes.

![Elegí mes y ruta, pulsá Consultar y revisá las cifras y el embudo. Descargar CSV exporta el resultado del panel.](assets/manual-demo/09-panel-administrador.png)

Figura 14. Elegí mes y ruta, pulsá Consultar y revisá las cifras y el embudo. Descargar CSV exporta el resultado del panel.

---

# Encontrar la actividad en auditoría

Menú > Auditoría. Localizá el evento correspondiente al registro que necesitás consultar. Esta pantalla permite consultar, no modificar la bitácora.

![Filtrá por mes, acción y ruta. La fila permite identificar la cuenta, el registro y el detalle de Comprobante adjuntado.](assets/manual-demo/10-auditoria.png)

Figura 15. Filtrá por mes, acción y ruta. La fila permite identificar la cuenta, el registro y el detalle de Comprobante adjuntado.

---

# Recorrido de uso y ayuda
## Cuatro pasos para utilizar el sistema
| Paso | Pantalla y objetivo |
| --- | --- |
| 1. Acceso | /login. Ingresar con la cuenta asignada. El rol determina las pantallas y operaciones disponibles. |
| 2. Consultas | /chat. Consultar stock, cartera o cotizaciones y abrir las tarjetas para revisar sus detalles. |
| 3. Venta y respaldo | /sales/new. Registrar una venta pequeña, revisar existencias, descargar el recibo y adjuntarlo desde Mis ventas. |
| 4. Resultado y control | /metrics. Consultar el mes de la venta y exportar PDF. El administrador puede revisar además panel, CSV y auditoría. |

Las rutas privadas requieren una sesión del rol autorizado. Los ejemplos CT12-S01-01, CT12-S01-02 y RC12-S01-01 requieren acceso a S01. Cada usuario debe utilizar su propia cuenta. Las credenciales se solicitan al administrador y se mantienen privadas.

## Resolver problemas frecuentes
- No aparecen datos: comprobá cuenta, ruta, mes y que existan registros para esos filtros.
- Se muestra un error de carga: revisá conexión, esperá la recuperación y usá la acción de reintento disponible.
- El stock es insuficiente: reducí la cantidad o elegí un producto con existencias. No es un fallo de diseño si la regla se cumple.
- La imagen no se adjunta: revisá tipo, tamaño, dimensiones y que la venta no tenga ya un comprobante.
- La app instalada conserva una vista anterior: reconectala a internet, cerrala y abrila para permitir la actualización; si ofrece actualizar, aceptá y repetí la consulta.
- Una pantalla rechaza el acceso: revisá el rol y la ruta con el administrador. No compartas otra cuenta para eludir el permiso.

## Recomendaciones de uso
Mantené una conexión a internet para consultar información actualizada y guardar operaciones. Antes de registrar una venta, verificá la pulpería, el producto, las existencias y el total.

Adjuntá únicamente comprobantes con datos ficticios en esta edición académica y revisá que correspondan al número de venta seleccionado. Si una consulta devuelve un resultado vacío, comprobá mes, ruta y permisos antes de repetirla.

Cerrá sesión cuando termines o antes de que otra persona utilice el dispositivo. No compartas contraseñas. Para cambios de permisos o incidencias que persistan, solicitá asistencia al administrador del sistema.
