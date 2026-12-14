# Bitácora · Semana 9

## Ajuste para declarar la PWA · 13/12/2026

El formulario de la universidad busca un service worker con uso de `caches` y un nombre de caché presente en ese archivo. `ngsw-config.json` es una configuración y no cumple ese contrato. Se agregó `public/sw.js`, registrado desde Angular, que importa el worker generado y mantiene su protocolo de actualizaciones y avisos. La caché explícita `istmania-ayuda-v1` guarda únicamente la ayuda pública sin conexión, con Cache First; no agrega datos del negocio ni una cola de ventas. Se actualizó la prueba de navegador para ejercitar ese registro y el enlace real de ayuda. El cambio debe publicarse antes de volver a verificar la entrega; las pruebas físicas de Android anteriores no se presentan como un nuevo ensayo de esta versión.

Validación local del ajuste: build cloud correcto, cuatro pruebas de configuración HTTPS y seguridad aprobadas y dos pruebas de navegador aprobadas (rutas públicas y PWA sin conexión). La prueba verifica que el enlace de ayuda no consulte la red si ya está en caché y que Angular responda a CHECK_FOR_UPDATES a través del wrapper. Esto no sustituye volver a recibir un aviso real en Android después de desplegar.

10 de diciembre de 2026. Trabajo preparado en las ramas `semana-9/app-mercado`, pendiente de commit y publicación.

Se agregó el panel del administrador con la cifra de ventas, unidades, embudo por clientes y exportación CSV. Se preparó la instalación de la aplicación en Android y iPhone, la apertura sin conexión y la exclusión de las respuestas privadas de la caché. Se corrigió el archivo de entrada de la app estática (`index.csr.html`), detectado al probar la recarga sin internet.

La foto del login pasó de 1,975,939 a 60,124 bytes; en la medición local el total de recursos bajó de 2,366,575 a 461,305 bytes. No es una medición de teléfono físico. Se añadieron metadatos de publicación, iconos, enlace para saltar al contenido y estados claros de conexión/carga.

En el backend se prepararon una cola transaccional de avisos de venta, el envío con Brevo y reintentos limitados. El proveedor está simulado en las pruebas; falta un correo real recibido. Se incorporaron logs JSON, agrupación de errores y monitor externo con alertas. La venta no se revierte si falla el envío del aviso.

Se ejecutó una restauración local real de las dos bases CI, con verificación de integridad y coincidencia del comprobante binario. Falta la restauración separada en Azure, instalación en ambos teléfonos y habilitar/verificar los servicios externos. Consultar `docs/operacion.md` y `docs/entrega-semana-9.md`; no declarar esas pruebas como hechas hasta realizarlas.

Validación local completada: 329 pruebas del backend, 58 unitarias del frontend en Node, 60 en navegador, 6 integraciones con SQL y 12 recorridos completos. También pasaron las pruebas del build público, PWA real sin conexión y protección de rutas. Resultados y límites en `docs/evidencias/semana-9/validacion-local.json`.


## Corrección y avisos · 12/12/2026

Se reprodujo y corrigió el fallo del ranking de pulperías con una cuenta SQL de permisos mínimos. Se preparó la migración 027, tarjetas de pulperías para móvil y recuperación ante consultas que superan 20 segundos. Se agregó Web Push con permiso explícito, registro por dispositivo/sesión y cola transaccional por venta; la migración 026 y los controles quedan en `docs/avisos-celular.md`. Las pruebas del proveedor son simuladas: falta recibir el aviso real después de publicar y configurar Render. La prueba física de iPhone se declara pendiente por falta de dispositivo; Android cubre el teléfono real que pide el enunciado.

## Publicación y comprobación · 13/12/2026

Se corrigió el lockfile de pnpm que impedía publicar el backend en Render. El responsable confirmó las métricas de pulperías funcionando después del despliegue. Se configuraron las claves VAPID en Render y el responsable recibió la prueba y el aviso de una venta nueva en Istmania instalada en Android; conserva las capturas. No se declara una prueba de iPhone ni recepción de correo Brevo.

Se configuró la clave del monitor en Render y GitHub. Actions comprobó el login, la salud y el acceso al monitor privado. Primero detectó un error reciente; después de 15 minutos sin nuevos fallos, la ejecución 49144753448 terminó en verde y cerró la incidencia real #43. Se realizó una prueba aislada del circuito de alerta con fallo simulado, sin interrumpir el servicio: incidencia #45 abierta y cerrada. Los resultados verificables y los límites quedan en `docs/evidencias/semana-9/monitoreo-produccion-2026-12-13.json`. No se confirmó entrega por correo de las notificaciones de GitHub. Siguen pendientes las mediciones físicas comparables, la restauración separada de Azure y la revisión final de la entrega antes del release.

Después se completó la prueba de restauración de Azure: el responsable creó copias de CHATBOT y DW_ISTMA desde el punto 13/12/2026 18:35 UTC. Se verificaron ambas Online e integridad sin errores. Los conteos de las cinco tablas de CHATBOT y las 30 de DW_ISTMA coinciden con sus originales; DW_ISTMA conserva 35 relaciones. El comprobante 620 recuperado tiene los mismos 170,607 bytes y SHA-256. Se exportaron informes de solo conteos y huella, sin imágenes ni información personal, y se documentó la comparación. Las bases de la app no se reemplazaron. Posteriormente el responsable confirmó en el chat la eliminación de ambas copias temporales el 13/12/2026; no se volvió a inspeccionar el portal después del borrado. La prueba y su limpieza reportada quedan documentadas. Evidencia: `docs/evidencias/semana-9/restauracion-azure-2026-12-13.json`.

El responsable reportó mediciones manuales en un Samsung Galaxy S21 Ultra: ingreso hasta el menú en 15 segundos con Wi-Fi y 14 con datos móviles; métricas de pulperías y productos en 3 segundos en ambas conexiones. Confirmó el uso de Istmania instalada y solo espera de carga, sin escritura de credenciales. Se guardaron como observaciones de la versión actual, sin inventar repeticiones, promedios ni mejora antes/después. Evidencia: `docs/evidencias/semana-9/rendimiento-android-2026-12-13.json`.

El responsable confirmó que los cinco primeros recorridos funcionaron y completó la revisión de auditoría: la pantalla muestra sus operaciones de esta semana. Quedan registrados los seis recorridos como comprobados por él en producción, con los límites de esa confirmación en `docs/evidencias/semana-9/recorridos-produccion-2026-12-13.json`. No se extrapola esa aprobación a todos los rechazos de permisos ni a un resultado futuro del evaluador de la universidad.
