# Entrega de la semana 9

## Preparado en código

- Panel exclusivo del administrador: monto vendido, ventas web, unidades, embudo de clientes asignados → con venta web del mes → con comprobante, filtros de mes/ruta y CSV del resultado consultado. Código: `src/app/dashboard/dashboard.component.ts`.
- Se conservan los seis flujos anteriores: crear cliente, registrar venta, consultar métricas/PDF, adjuntar/recuperar comprobante, administrar usuarios y consultar auditoría. Supervisor continúa con acceso de lectura a su ruta.
- PWA con manifest, iconos de Android/iPhone, instrucciones de instalación y página sin conexión. Caché de código público; respuestas privadas excluidas. Código: `src/app/shared/pwa-status.component.ts`, `ngsw-config.json`.
- Aviso de venta por correo con cola, reintentos e integración HTTP con Brevo. Backend: `src/operations/sale-notifications.service.ts`, migración 025. Aún necesita configuración y recepción real en producción.
- Logs JSON, errores agrupados, monitor externo y alerta en GitHub. Backend: `src/operations/monitoring.service.ts`; frontend: `.github/workflows/operacion.yml`.
- Salud JSON, descripción, Open Graph, robots, iconos y página 404 propia. Vercel conserva los accesos públicos conocidos y devuelve el archivo `404.html` para rutas inexistentes; Angular conserva también su pantalla de enlace no encontrado.
- Login más liviano; etiqueta de estado de conexión, enlace para saltar al contenido, etiquetas de campos, foco visible y botones táctiles del panel.

## Los cinco principios de experiencia

| Principio | Evidencia |
| --- | --- |
| Mostrar estado | Consultando, preparando descarga, envío pendiente, conexión ausente. |
| Usar lenguaje del usuario | Monto vendido, pulperías, ruta, comprobante. |
| Prevenir errores | Existencias verificadas en SQL; no duplicar ventas por reintento; exportar filtros ya consultados. |
| Reconocer antes que recordar | Menú por rol, selector de ruta, embudo con etapas visibles. |
| Ayudar a recuperarse | Mensajes para reintentar consulta/descarga y página sin conexión con instrucciones. |

Accesibilidad comprobada automáticamente: etiquetas de filtros, controles por rol, menú por teclado/foco, vista de 390 px sin desbordamiento. Falta completar revisión manual con VoiceOver/TalkBack y los dos teléfonos reales; no equivale a una certificación WCAG.

## Orden para publicarlo

1. En Azure **DW_ISTMA de la réplica académica**, ejecutar la migración del backend `database/academic/025_operacion_panel_avisos.sql`, completa. Requiere la 024 ya aplicada. No ejecutar sobre una base empresarial.
2. Backend: revisar cambios, commit, push, PR, checks verdes, merge y esperar Live en Render. Commit sugerido: `feat: agregar panel de ventas y avisos por correo`.
3. Copiar el SHA completo de ese commit en `scripts/ci/backend-ref`. Regenerar `scripts/export-db-schema.ps1 -BackendDirectory <ruta>` después del commit del backend; verificar `backendWorktreeUncommitted=false`. No publicar este frontend con el SHA anterior: faltaría la migración 025 en CI.
4. Frontend: commit sugerido `feat: preparar app instalable y panel de administración`, push, PR, todos los checks verdes, merge y esperar Ready en Vercel.
5. Configurar push o correo y MONITOR_KEY según `docs/avisos-celular.md` y `docs/operacion.md`; ejecutar monitor y verificar recepción real de un aviso con una cuenta propia.
6. Probar al menos un teléfono real, los seis flujos y roles en producción; hacer la restauración separada de Azure y documentar resultados.
7. Ejecutar manualmente Actions → Publicar semana-9 solo con las comprobaciones verdaderamente terminadas. El workflow comprueba el commit exacto, CI, secretos, historial real y archivos. No se ha publicado todavía el release.

## Instalación y prueba en Android

Antes de publicar, anotar cuánto tarda en aparecer el login actual en cada teléfono. Repetir después de publicar con el mismo equipo, navegador y red, sin caché. Guardar ambas medidas con su fecha; las cifras locales de `operacion.md` no reemplazan esta comparación.

Abrir el dominio público en Chrome → menú ⋮ → Instalar aplicación o Agregar a pantalla principal. Abrir desde el icono y comprobar que aparece independiente del navegador. Iniciar sesión con una cuenta propia, consultar un reporte, cerrar y volver a abrir. Activar modo avión: debe abrir la app y mostrar el aviso sin conexión; no debe afirmar que guardó una venta. Desactivar modo avión, consultar de nuevo y cerrar sesión. Anotar modelo, versión de Android/Chrome, fecha, resultado y captura.

## Instalación y prueba en iPhone

Abrir el mismo dominio en Safari → Compartir → Agregar a inicio (activar Abrir como app si aparece) → Agregar. Abrir desde el icono, repetir ingreso, consulta, cierre/reapertura, modo avión y recuperación. El botón automático de instalación puede no aparecer en iOS; la opción de Safari es válida. Anotar modelo, versión de iOS/Safari, fecha, resultado y captura.

Actualización 12/12/2026: el responsable pudo probar Android y no consiguió iPhone. La entrega pide un teléfono real: completar la evidencia de Android antes de marcar `phones_verified`. La prueba física de iPhone se declara pendiente.

Actualización 13/12/2026: el responsable confirmó Web Push en Android con Istmania instalada, tanto al enviar la prueba como al registrar una venta nueva, y conserva las capturas. Render ya tiene las claves VAPID y el backend actualizado. Esta comprobación acredita la recepción en Android; no acredita una prueba de iPhone ni un envío real de Brevo.

Monitoreo comprobado el 13/12/2026: `MONITOR_KEY` configurada en Render y GitHub, ejecución de Actions en verde y cierre automático de la alerta real tras la recuperación. Prueba aislada de apertura/cierre de incidencia también completada. Enlaces, resultados y límites en `docs/operacion.md` y `docs/evidencias/semana-9/monitoreo-produccion-2026-12-13.json`.

Restauración real en Azure comprobada el 13/12/2026: copias separadas de CHATBOT y DW_ISTMA, integridad sin errores, conteos iguales a los originales y comprobante 620 con mismo tamaño y SHA-256. Evidencia y CSV en `docs/evidencias/semana-9/restauracion-azure-2026-12-13.json` y archivos asociados. El responsable confirmó la eliminación de ambas copias temporales el 13/12/2026. Se registraron mediciones de la versión actual en Android; no acreditan mejora antes/después. Falta el repaso final de los seis recorridos/roles y los requisitos del release.

## Datos para la plataforma

Notificaciones e integración externa:

- Canal: Push (Web Push recibido en Android, según la comprobación del responsable).
- Archivo que envía la notificación: `backend-verification/push.service.ts`.
- Texto exacto: `Venta registrada · Istmania`.
- Servicio externo: Web Push, mediante los servicios push del navegador y VAPID.
- Archivo que lo usa: `backend-verification/push-transport.ts`.
- Nombre exacto de la biblioteca: `web-push`.

Son copias verificadas del código real del backend, no una implementación nueva en el navegador. Las rutas de origen y el control de coincidencia están documentados en `backend-verification/README.md`. No se declara recepción real de correo Brevo.

PWA, después de publicar el ajuste del worker propio:

- Ruta del service worker en el repo: `public/sw.js`.
- Nombre exacto de la caché propia: `istmania-ayuda-v1`.
- `start_url` del manifest: `/login`.
- Estrategia principal: `cache-first` para los recursos públicos guardados y la ayuda. El worker propio importa Angular para conservar actualizaciones y Web Push.
- Explicación: «El service worker guarda el shell de la aplicación y la ayuda en Cache Storage con estrategia cache-first. El manifest inicia en /login. Sin conexión puedo abrir esa estructura y leer la ayuda después de haber instalado la PWA con internet. La API requiere red para iniciar sesión, registrar ventas y consultar inventario, métricas o reportes actuales. No se almacenan respuestas privadas ni ventas pendientes en caché: evito datos desactualizados y registros duplicados. La instalación y las notificaciones requieren HTTPS.»

La prueba `test/pwa-build.test.cjs` comprueba el worker registrado, la comunicación con Angular, el contenido limitado de la caché propia, la ayuda sin red y que la API privada no quede guardada. La comprobación física de notificaciones en Android corresponde a la versión anterior: después de publicar este cambio hay que volver a probar Enviar prueba y una venta, sin declarar ese nuevo ensayo como hecho por adelantado.

Repaso confirmado por el responsable el 13/12/2026: los cinco primeros recorridos ya estaban probados y la auditoría muestra las operaciones de esta semana. Se registran los seis como aprobados por confirmación del responsable, sin presentarlos como una nueva ejecución del agente. Evidencia: `docs/evidencias/semana-9/recorridos-produccion-2026-12-13.json`. Esto no acredita por sí solo los rechazos de acceso entre los tres roles o rutas; revisar esa matriz y los requisitos del release antes de publicarlo.

Inicio: `https://frontend-chatbot-alpha-six.vercel.app/`.
Login: `https://frontend-chatbot-alpha-six.vercel.app/login`.
Privada: `https://chatbotbackendlocal-1.onrender.com/dashboard/summary` (401 sin sesión).
Salud JSON: `https://frontend-chatbot-alpha-six.vercel.app/health`.

La entrega exige 45 commits en 15 días distintos y actividad reciente real. No se crean fechas ni commits vacíos para cumplir números. El export procede de SQL CI aislado y lo declara en `source`; no se presenta como una inspección de Azure.
