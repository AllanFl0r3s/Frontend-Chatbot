# Operación de Istmania · Semana 9

Actualizado el 13 de diciembre de 2026. Réplica académica con datos ficticios.
Este documento distingue las pruebas locales de los servicios que el responsable debe configurar y comprobar en producción.

## Rendimiento medido

Medición reproducible: build cloud local, Chromium móvil emulado 390 × 844, caché vacía, recursos externos bloqueados. Ejecutar `node scripts/week9/measure-build.cjs` después del build.

| Medida | Antes | Después |
| --- | ---: | ---: |
| Transferencia de recursos del login | 2,366,575 bytes | 461,305 bytes |
| Duración de navegación local | 70 ms | 66 ms |
| Desbordamiento horizontal | No | No |
| Fotografía principal | 1,975,939 bytes PNG | 60,124 bytes WebP |

La transferencia bajó aproximadamente 80.5 %. El tiempo local es orientativo, varía entre ejecuciones y no demuestra una mejora de velocidad en un teléfono real. Se conservan los JSON antes/después en `docs/evidencias/semana-9/`. iPhone queda pendiente por falta de dispositivo.

El 13/12/2026 el responsable reportó tiempos manuales con cronómetro en un Samsung Galaxy S21 Ultra, sobre la versión publicada:

| Recorrido reportado | Wi-Fi | Datos móviles |
| --- | ---: | ---: |
| Ingreso hasta mostrar el menú | 15 s | 14 s |
| Consulta de métricas de pulperías | 3 s | 3 s |
| Consulta de productos más vendidos | 3 s | 3 s |

Son observaciones del responsable, sin desglose de repeticiones ni promedio. Confirmó que usó Istmania instalada y midió solo espera de carga, sin escribir credenciales. Los 14–15 segundos hasta el menú no se presentan como carga exclusiva del formulario de login ni como tiempo de respuesta HTTP. No se atribuyen al servidor, la conexión o el teléfono sin una medición que separe esas etapas. No existe una comparación antes/después del mismo recorrido en el teléfono; queda pendiente. Evidencia: `docs/evidencias/semana-9/rendimiento-android-2026-12-13.json`.

## Los cuatro pilares

| Pilar | Implementación | Comprobación pendiente en producción |
| --- | --- | --- |
| Logs | Interceptor del backend: request ID, método, sección, estado, duración e identificador de usuario cuando está autenticado. Formato JSON en Render; sin cuerpos, tokens, correos ni consultas SQL. | Revisar una petición correcta y una fallida en Render. Los rechazos de guards ocurren antes del interceptor; esto no sustituye la auditoría comercial. |
| Errores y alertas | `ErroresOperacion` agrupa por día UTC, origen y sección. Navegador envía solo la sección; límite de 20 avisos/minuto por IP y proceso. Monitor privado con `MONITOR_KEY`; workflow externo abre una incidencia y la cierra al recuperarse. | Configurar la misma clave aleatoria (32+ caracteres) en Render y en GitHub Secrets. Ejecutar Actions y comprobar que se abre/cierra una alerta de prueba. Sin clave, solo se mide disponibilidad. |
| Disponibilidad | Workflow `operacion.yml`, programado cada 5 minutos, consulta login HTTPS y `/health` JSON. Resultado en artefacto por 14 días; sin credenciales comerciales. | Publicar el workflow en main y ejecutar una primera vez. GitHub puede retrasar cron; no es un SLA. Render Free puede arrancar lentamente y superar los 4 segundos exigidos por el curso. |
| Respaldos y restauración | Prueba local con checksum y restauración separada; prueba real de PITR en Azure de CHATBOT y DW_ISTMA el 13/12/2026, integridad aprobada, conteos iguales y un comprobante binario coincidente. | El responsable confirmó la eliminación de las dos copias temporales el 13/12/2026. No se declara una copia fuera de Azure ni una revisión de la facturación final. |

La auditoría comercial conserva cliente creado, venta registrada y comprobante adjuntado, y solo la consulta el administrador. El monitor de errores conserva contadores diarios, no incidentes con trazas o datos libres. La pantalla muestra grupos con actividad reciente; su cantidad es el total del grupo del día, no un conteo exacto de los últimos 15 minutos.

## Monitoreo comprobado en producción · 13/12/2026

Se configuró `MONITOR_KEY` en Render y GitHub Actions, sin incluir su valor en el repositorio. El workflow `operacion.yml` está publicado en `main` y programado cada cinco minutos; GitHub puede retrasar su ejecución. La comprobación autenticada consulta únicamente los grupos de errores, sin cuentas de vendedores ni datos de clientes.

La ejecución [49144125740](https://github.com/AllanFl0r3s/Frontend-Chatbot/actions/runs/49144125740) detectó correctamente un error reciente: login y salud respondían 200, pero existía un grupo con última actividad dentro de los 15 minutos. No se borraron contadores para forzar la recuperación. Después de terminar esa ventana sin nuevos errores, la ejecución [49144753448](https://github.com/AllanFl0r3s/Frontend-Chatbot/actions/runs/49144753448) terminó en verde: login 200 en 344 ms, salud 200 en 84 ms y monitor privado correcto, sin grupos recientes. GitHub Actions cerró automáticamente la [alerta real #43](https://github.com/AllanFl0r3s/Frontend-Chatbot/issues/43).

Se probó también el circuito de apertura/cierre con una copia aislada del script, forzando solamente el resultado fallido de esa ejecución y usando una incidencia identificada como prueba. La aplicación siguió disponible. La [prueba automática #45](https://github.com/AllanFl0r3s/Frontend-Chatbot/issues/45) se abrió y después se cerró al ejecutar sin el fallo forzado. Una incidencia duplicada creada durante la revisión de una respuesta tardía se cerró como tal; no constituye otra prueba automática. Evidencia y límites: `docs/evidencias/semana-9/monitoreo-produccion-2026-12-13.json`.

El canal comprobado es GitHub Issues y Actions. No se ha confirmado recepción de un correo; depende de las preferencias de notificaciones de la cuenta GitHub y de la suscripción al repositorio/incidencia. No se modificaron esos ajustes. El `/health` comprueba el proceso, no todas las dependencias ni los seis recorridos del producto. Render gratuito puede suspenderse y superar el timeout de 65 segundos: ocurrió en la ejecución anterior del 13/12, que generó una alerta real de disponibilidad.

El responsable confirmó además Web Push recibido en Istmania instalada en Android: Enviar prueba y una venta nueva, con capturas conservadas por él. Esa comprobación no acredita correo Brevo ni iPhone; ver `docs/avisos-celular.md`.

## Restauración ejecutada

El 10/12/2026 se restauraron de verdad `CHATBOT_WEEK7_CI` y `DW_ISTMA_WEEK7_CI` en copias temporales locales: 5 y 28 tablas respectivamente, integridad aprobada y comprobante binario coincidente. Evidencia: `docs/evidencias/semana-9/restauracion.json`.

Comando local: `./scripts/week9/restore-drill.ps1 -BackendDirectory <ruta-del-backend>`. Solo admite las bases CI con marca de propiedad; no conecta Azure ni borra bases originales. Las copias restauradas propias se eliminan al terminar; los respaldos quedan protegidos en la carpeta del servicio SQL, fuera de Git. No cambiar permisos de esa carpeta para publicarlos.

Para repetir la prueba de Azure, revisar en el portal la configuración real de backup y restaurar cada base con un nombre diferente. Elegir un punto conocido, revisar tablas y un comprobante ficticio y anotar fecha, punto restaurado, duración y resultado. No sobrescribir la base activa ni cambiar la conexión de la app durante la prueba. Las imágenes de comprobantes están en SQL y deben recuperarse junto con la base. Después de revisar la copia, eliminar únicamente el recurso temporal identificado, con autorización.

Prueba real en Azure del 13/12/2026: el responsable inició `CHATBOT_RESTORE_20261213` y `DW_ISTMA_RESTORE_20261213`, ambas desde el punto 18:35 UTC (12:35 en Honduras). Las implementaciones terminaron y ambas copias quedaron Online en plan Básico. `DBCC CHECKDB WITH NO_INFOMSGS` terminó sin errores en ambas. Los cinco conteos de CHATBOT coinciden con el original: mensajes 479, perfil 1, roles 3, sesiones 122 y usuarios 8. DW_ISTMA recuperó 30 tablas y 35 relaciones; los conteos de las 30 tablas coinciden exactamente con el origen, incluidos 329 registros de ventas y 7 comprobantes. El comprobante de la venta 620 coincide en tamaño (170,607 bytes) y SHA-256. No se consultaron contraseñas, contenido de mensajes ni datos de clientes; no se descargaron las imágenes.

Se guardaron los dos CSV originales del informe de DW_ISTMA y se compararon de forma automática: cero diferencias de conteos y misma huella del comprobante. Evidencia: `docs/evidencias/semana-9/restauracion-azure-2026-12-13.json`, `azure-dw-source-20261213.csv` y `azure-dw-restored-20261213.csv` en esa carpeta. Las consultas repetibles están en `scripts/week9/azure-restore-verify.sql` y `scripts/week9/azure-restore-report.sql`. La comprobación de contenido binario corresponde a un comprobante; no es una revisión visual de las siete imágenes. No se inventa una duración exacta de restauración: el portal se revisó después de terminar. Las conexiones de Istmania permanecieron en las bases originales. El responsable confirmó el 13/12/2026 que eliminó ambas copias temporales. Esta confirmación procede del chat; no se inspeccionó de nuevo el portal ni la facturación después del borrado.

## Correos e integración externa

La migración `025_operacion_panel_avisos.sql` crea una cola durable dentro de la misma transacción de la venta. No crea avisos para ventas antiguas. Cada venta genera un único trabajo por restricción UNIQUE; reintentar la venta con su solicitud original no lo duplica.

En Render: mantener `NOTIFICATIONS_ENABLED=false` al desplegar; configurar de forma privada `BREVO_API_KEY`, un remitente verificado en `NOTIFICATION_FROM_EMAIL` (o `RECOVERY_FROM_EMAIL`) y `FRONTEND_URL=https://frontend-chatbot-alpha-six.vercel.app`. Después habilitar `NOTIFICATIONS_ENABLED=true` y realizar una venta con una cuenta de prueba cuyo correo controles. Nunca poner claves en Vercel ni en el repositorio.

El worker consulta cada minuto y utiliza `POST https://api.brevo.com/v3/smtp/email`, timeout de 10 segundos, reserva de 5 minutos, hasta cinco intentos y pausa de 15 minutos tras un fallo. Sin configuración no consume intentos. Las direcciones reservadas de ejemplo se omiten. Solo envía número de venta y enlace protegido; no envía cliente, productos, importe ni ubicación. Usa la clave de idempotencia de Brevo, dentro de los límites temporales del proveedor; no promete entrega exactamente una vez en toda circunstancia.

ENVIADA significa aceptada por el proveedor, no entrega confirmada al buzón. Verificar recepción y registrar fecha con una cuenta propia antes del release. Los tests usan un proveedor simulado; no han enviado correos reales. Un fallo de correo conserva la venta y el inventario ya confirmados. Google Maps como enlace no se declara como API externa; la integración HTTP es Brevo.

## PWA y datos privados

Manifest con iconos 192/512, icono Apple 180, HTTPS en producción y pantalla independiente. El registro usa `public/sw.js`, que importa primero `ngsw-worker.js` y conserva el shell, las actualizaciones y Web Push de Angular. La caché de Angular guarda código e imágenes públicas; `dataGroups` está vacío. No se almacenan respuestas de la API privada, ventas ni reportes en Cache Storage. El token de sesión sigue en localStorage como antes; usar Salir en equipos compartidos.

`public/sw.js` también abre la caché propia `istmania-ayuda-v1` con `caches.open(CACHE_NAME)`. Solo guarda `/offline.html`, sin credenciales y con estrategia Cache First. El enlace «Qué puedo hacer» usa `/offline.html?ngsw-bypass=true`: Angular deja pasar esa petición y el manejador propio devuelve la ayuda guardada. Los POST, las peticiones con Authorization, los otros orígenes y las demás rutas no entran en esa caché. Durante install se descarga la ayuda y durante activate se eliminan únicamente versiones anteriores cuyo nombre empiece por `istmania-ayuda-`; nunca se borran las cachés de Angular. Una falla de preparación de la ayuda no bloquea la instalación del worker de Angular. Las respuestas actuales del negocio siempre requieren red.

Sin red se abre el shell y hay una página útil `/offline.html`; guardar ventas, adjuntar comprobantes y consultar cifras actuales requieren conexión. No existe cola de ventas sin conexión. El SW versiona el código por hashes. Las nuevas versiones se usan al cerrar y volver a abrir la app; el equipo no debe dejar pestañas antiguas abiertas durante la comprobación de una publicación.

## URL de salud y recuperación

`https://frontend-chatbot-alpha-six.vercel.app/health` reenvía el JSON público de `https://chatbotbackendlocal-1.onrender.com/health`. Responde `{ "status": "ok" }`, sin datos ni autenticación. Es una prueba ligera del proceso; no garantiza que Azure o Brevo estén disponibles. Ante un fallo revisar Actions → Operación de Istmania y logs de Render; conservar la venta y corregir primero la dependencia que falló.

Referencias: [service worker Angular](https://angular.dev/ecosystem/service-workers/config), [API transaccional de Brevo](https://developers.brevo.com/reference/send-transac-email).


## Push del celular

El 12/12/2026 se preparó Web Push como alternativa al correo para la notificación de una venta. Configuración, límites, permisos, pruebas y pasos de producción en [avisos-celular.md](avisos-celular.md). La generación de claves local no habilita envíos en Render. Antes de acreditar la notificación se debe recibir una de verdad en el Android del responsable. La falta de iPhone se documenta; el enunciado pide un teléfono real.
