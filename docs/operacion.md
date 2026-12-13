# Operación de Istmania · Semana 9

Actualizado el 10 de diciembre de 2026. Réplica académica con datos ficticios.
Este documento distingue las pruebas locales de los servicios que el responsable debe configurar y comprobar en producción.

## Rendimiento medido

Medición reproducible: build cloud local, Chromium móvil emulado 390 × 844, caché vacía, recursos externos bloqueados. Ejecutar `node scripts/week9/measure-build.cjs` después del build.

| Medida | Antes | Después |
| --- | ---: | ---: |
| Transferencia de recursos del login | 2,366,575 bytes | 461,305 bytes |
| Duración de navegación local | 70 ms | 66 ms |
| Desbordamiento horizontal | No | No |
| Fotografía principal | 1,975,939 bytes PNG | 60,124 bytes WebP |

La transferencia bajó aproximadamente 80.5 %. El tiempo local es orientativo, varía entre ejecuciones y no demuestra una mejora de velocidad en un teléfono real. Se conservan los JSON antes/después en `docs/evidencias/semana-9/`. Falta medir el mismo recorrido en Android real, con la misma red y anotando modelo, navegador, fecha y resultado. iPhone queda pendiente por falta de dispositivo. No se declara esa prueba como hecha.

## Los cuatro pilares

| Pilar | Implementación | Comprobación pendiente en producción |
| --- | --- | --- |
| Logs | Interceptor del backend: request ID, método, sección, estado, duración e identificador de usuario cuando está autenticado. Formato JSON en Render; sin cuerpos, tokens, correos ni consultas SQL. | Revisar una petición correcta y una fallida en Render. Los rechazos de guards ocurren antes del interceptor; esto no sustituye la auditoría comercial. |
| Errores y alertas | `ErroresOperacion` agrupa por día UTC, origen y sección. Navegador envía solo la sección; límite de 20 avisos/minuto por IP y proceso. Monitor privado con `MONITOR_KEY`; workflow externo abre una incidencia y la cierra al recuperarse. | Configurar la misma clave aleatoria (32+ caracteres) en Render y en GitHub Secrets. Ejecutar Actions y comprobar que se abre/cierra una alerta de prueba. Sin clave, solo se mide disponibilidad. |
| Disponibilidad | Workflow `operacion.yml`, programado cada 5 minutos, consulta login HTTPS y `/health` JSON. Resultado en artefacto por 14 días; sin credenciales comerciales. | Publicar el workflow en main y ejecutar una primera vez. GitHub puede retrasar cron; no es un SLA. Render Free puede arrancar lentamente y superar los 4 segundos exigidos por el curso. |
| Respaldos y restauración | Prueba local real `BACKUP WITH CHECKSUM`, `RESTORE VERIFYONLY`, restauración separada, `DBCC CHECKDB` y comparación SHA-256 del contenido de un comprobante. | Revisar PITR y retención en Azure, y restaurar una copia de ambas bases en Azure. El resultado local NO acredita una restauración de Azure ni una copia fuera del servidor. |

La auditoría comercial conserva cliente creado, venta registrada y comprobante adjuntado, y solo la consulta el administrador. El monitor de errores conserva contadores diarios, no incidentes con trazas o datos libres. La pantalla muestra grupos con actividad reciente; su cantidad es el total del grupo del día, no un conteo exacto de los últimos 15 minutos.

## Restauración ejecutada

El 10/12/2026 se restauraron de verdad `CHATBOT_WEEK7_CI` y `DW_ISTMA_WEEK7_CI` en copias temporales locales: 5 y 28 tablas respectivamente, integridad aprobada y comprobante binario coincidente. Evidencia: `docs/evidencias/semana-9/restauracion.json`.

Comando local: `./scripts/week9/restore-drill.ps1 -BackendDirectory <ruta-del-backend>`. Solo admite las bases CI con marca de propiedad; no conecta Azure ni borra bases originales. Las copias restauradas propias se eliminan al terminar; los respaldos quedan protegidos en la carpeta del servicio SQL, fuera de Git. No cambiar permisos de esa carpeta para publicarlos.

Para Azure, revisar en el portal la configuración real de backup y restaurar cada base con un nombre diferente (por ejemplo `CHATBOT_RESTORE_20261210`, `DW_ISTMA_RESTORE_20261210`). Elegir un punto conocido, revisar tablas y un comprobante ficticio y anotar fecha, punto restaurado, duración y resultado. No sobrescribir la base activa ni cambiar la conexión de la app durante la prueba. Las imágenes de comprobantes están en SQL y deben recuperarse junto con la base. Después de revisar la copia, eliminar únicamente el recurso temporal identificado. Falta esta evidencia del responsable.

## Correos e integración externa

La migración `025_operacion_panel_avisos.sql` crea una cola durable dentro de la misma transacción de la venta. No crea avisos para ventas antiguas. Cada venta genera un único trabajo por restricción UNIQUE; reintentar la venta con su solicitud original no lo duplica.

En Render: mantener `NOTIFICATIONS_ENABLED=false` al desplegar; configurar de forma privada `BREVO_API_KEY`, un remitente verificado en `NOTIFICATION_FROM_EMAIL` (o `RECOVERY_FROM_EMAIL`) y `FRONTEND_URL=https://frontend-chatbot-alpha-six.vercel.app`. Después habilitar `NOTIFICATIONS_ENABLED=true` y realizar una venta con una cuenta de prueba cuyo correo controles. Nunca poner claves en Vercel ni en el repositorio.

El worker consulta cada minuto y utiliza `POST https://api.brevo.com/v3/smtp/email`, timeout de 10 segundos, reserva de 5 minutos, hasta cinco intentos y pausa de 15 minutos tras un fallo. Sin configuración no consume intentos. Las direcciones reservadas de ejemplo se omiten. Solo envía número de venta y enlace protegido; no envía cliente, productos, importe ni ubicación. Usa la clave de idempotencia de Brevo, dentro de los límites temporales del proveedor; no promete entrega exactamente una vez en toda circunstancia.

ENVIADA significa aceptada por el proveedor, no entrega confirmada al buzón. Verificar recepción y registrar fecha con una cuenta propia antes del release. Los tests usan un proveedor simulado; no han enviado correos reales. Un fallo de correo conserva la venta y el inventario ya confirmados. Google Maps como enlace no se declara como API externa; la integración HTTP es Brevo.

## PWA y datos privados

Manifest con iconos 192/512, icono Apple 180, HTTPS en producción, pantalla independiente y service worker Angular. La caché guarda código e imágenes públicas; `dataGroups` está vacío. No se almacenan respuestas de la API privada, ventas ni reportes en Cache Storage. El token de sesión sigue en localStorage como antes; usar Salir en equipos compartidos.

Sin red se abre el shell y hay una página útil `/offline.html`; guardar ventas, adjuntar comprobantes y consultar cifras actuales requieren conexión. No existe cola de ventas sin conexión. El SW versiona el código por hashes. Las nuevas versiones se usan al cerrar y volver a abrir la app; el equipo no debe dejar pestañas antiguas abiertas durante la comprobación de una publicación.

## URL de salud y recuperación

`https://frontend-chatbot-alpha-six.vercel.app/health` reenvía el JSON público de `https://chatbotbackendlocal-1.onrender.com/health`. Responde `{ "status": "ok" }`, sin datos ni autenticación. Es una prueba ligera del proceso; no garantiza que Azure o Brevo estén disponibles. Ante un fallo revisar Actions → Operación de Istmania y logs de Render; conservar la venta y corregir primero la dependencia que falló.

Referencias: [service worker Angular](https://angular.dev/ecosystem/service-workers/config), [API transaccional de Brevo](https://developers.brevo.com/reference/send-transac-email).


## Push del celular

El 12/12/2026 se preparó Web Push como alternativa al correo para la notificación de una venta. Configuración, límites, permisos, pruebas y pasos de producción en [avisos-celular.md](avisos-celular.md). La generación de claves local no habilita envíos en Render. Antes de acreditar la notificación se debe recibir una de verdad en el Android del responsable. La falta de iPhone se documenta; el enunciado pide un teléfono real.
