# Avisos del celular y corrección de métricas

Actualizado el 13/12/2026. Backend y frontend publicados; claves VAPID configuradas en Render. El responsable confirmó la recepción de la prueba y de una venta nueva en Istmania instalada en su Android, y guardó capturas. iPhone no probado.

## Error de pulperías

La consulta agregada al incorporar la ubicación hacía JOIN directo con `academico.Clientes` y `academico.ClienteAlta`. La cuenta SQL de la app solo tenía SELECT sobre las vistas. Las pruebas anteriores usaban una cuenta CI con permisos amplios y no detectaban ese fallo de producción.

La migración `027_metricas_permisos_ubicacion.sql` agrega los campos de ubicación a `dbo.VWchatbot_METRICAS_COMPRAS`, con cadena de propiedad y SELECT de la vista. La API agrupa desde esa vista y conserva sus filtros por ruta. No se conceden permisos generales de lectura/escritura sobre tablas. La prueba `test/metrics-permissions.integration.cjs` crea un usuario CI sin login, reproduce el permiso denegado en el JOIN anterior y comprueba que la consulta corregida sí funciona, sin UPDATE libre ni clientes de otra ruta. El SQL no modifica ventas ni clientes.

En Android se muestran tarjetas con nombre, código, monto, cantidades, última compra y ubicación. La consulta termina con un mensaje recuperable si supera 20 segundos; no queda cargando indefinidamente. PC conserva la tabla.

## Notificación real del celular

Se usa Web Push estándar, VAPID y el service worker de Angular. No es un mensaje emergente dentro de la página. En Registrar venta aparecen Activar avisos, Enviar prueba y Desactivar. El navegador pide permiso solo al pulsar Activar avisos. Bloquearlo muestra instrucciones y no provoca solicitudes repetidas.

Cada dispositivo queda vinculado a la cuenta y sesión verificadas en el servidor; el cuerpo no puede seleccionar usuario ni ruta. Se limita el registro a tres dispositivos activos. La migración `026_avisos_push.sql` crea `PushDispositivos` y `PushAvisos`, y encola un aviso por venta/dispositivo en la misma transacción de VentaRegistro. Una venta fallida no genera aviso; reintentar la misma solicitud no duplica trabajos. Solo se generan avisos de ventas nuevas para dispositivos activos.

El servidor procesa la cola cada 30 segundos, reserva cinco trabajos durante cinco minutos, reintenta fallos en dos minutos y limita a cinco intentos. Cada dispositivo tiene su propio estado. Un 404/410 del proveedor desactiva la suscripción vencida. Antes de enviar se vuelven a comprobar cuenta, rol, contraseña y sesión: al cerrar o vencer la sesión se dejan de enviar avisos. Al volver a entrar hay que activar el dispositivo para la sesión nueva.

Solo se admiten endpoints HTTPS de FCM, Mozilla y Apple; se rechazan destinos privados y claves inválidas. La clave privada VAPID nunca llega al frontend ni aparece en los logs. El contenido incluye el número de venta y un enlace privado, sin nombres, productos, importes ni ubicación. Al tocarlo, la app exige sesión y permisos para abrir el comprobante. El proveedor recibe un mensaje cifrado. ENVIADA significa aceptada por el proveedor; verificar recepción en el teléfono. El tag de la notificación reduce duplicados visibles, sin prometer entrega exactamente una vez.

## Publicación, en orden

1. Ejecutar completos **027_metricas_permisos_ubicacion.sql** y **026_avisos_push.sql** en **DW_ISTMA de la réplica académica de Azure**. La 027 requiere la 023 y es independiente de la 026; la 026 requiere la 025. No usar la base de la empresa.
2. Backend: commit, push, PR, checks, merge y Live en Render. Mensaje sugerido: `fix: corregir metricas de pulperias y agregar avisos al celular`.
3. Actualizar el SHA completo del backend en `scripts/ci/backend-ref` y regenerar el export después del commit. El frontend no debe publicar con la referencia anterior: CI necesita las migraciones y pruebas nuevas.
4. Frontend: commit `feat: mostrar pulperias en movil y activar avisos de ventas`, push, PR, checks verdes, merge y Ready en Vercel.
5. En Render → Environment, copiar las variables del archivo privado local `.private-push/vapid-render.env` del backend. Se generó con `node scripts/create-push-keys.cjs`, está excluido de Git y no se imprime. No pegar el archivo en chats, README ni frontend. Incluye PUSH_ENABLED, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT y FRONTEND_URL. Guardar los cambios y esperar Live. Conservar ese mismo par de claves; cambiarlo obliga a renovar las suscripciones.
6. Android: cerrar y volver a abrir Istmania, entrar como vendedor → Registrar venta → Activar avisos → Permitir → Enviar prueba. Esperar hasta un minuto y revisar la barra de notificaciones. Si no aparece, revisar los permisos del sitio/app, ajustes de Chrome, modo No molestar y ahorro de batería.
7. Registrar una venta ficticia, revisar la notificación y tocarla para abrir Mis ventas. Guardar captura del aviso y del registro que lo generó. Comprobar Desactivar y el cierre de sesión.

La aplicación debe estar publicada por HTTPS y su service worker activo; el servidor debe estar disponible. Render Free puede suspenderse y retrasar avisos. No se garantiza entrega inmediata ni funcionamiento sin conexión. No hace falta abrir puertos ni exponer claves SQL.

## Entrega de semana 9

El enunciado pide probar en un teléfono real. El responsable cuenta con Android; iPhone se documenta como no probado por falta de dispositivo. Se conserva el icono y la guía para iOS. No se bloquea el release por no disponer de ambos sistemas.

Se puede acreditar la notificación con el push recibido al registrar una venta, o con el correo ya implementado, pero no con una simulación de tests. Las pruebas automáticas usan un transporte simulado. La recepción física de Web Push fue confirmada por el responsable el 13/12/2026 en su Android con la PWA instalada: primero Enviar prueba y después una venta nueva. Las capturas las conserva el responsable; no se han incorporado al repositorio ni se documenta su modelo o versión del sistema sin verificarlos. El correo con Brevo sigue sin recepción real acreditada. Quedan las demás evidencias de operación indicadas en `operacion.md`.

Referencias: [SwPush de Angular](https://angular.dev/api/service-worker/SwPush), [notificaciones del service worker](https://angular.dev/ecosystem/service-workers/push-notifications), [biblioteca Web Push](https://github.com/web-push-libs/web-push).
