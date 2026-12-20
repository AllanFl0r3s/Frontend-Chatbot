# Control de acceso del backend

route-access.service.ts es una copia exacta y verificable del servicio ejecutado
en el repositorio ChatbotBackendLocal, no una segunda implementacion en Angular.
El export identifica el repositorio, archivo original y commit. La aplicacion
publicada usa ese servicio en NestJS para comprobar cuentas activas y rutas.

El generador copia el archivo del backend y CI comprueba que coincide byte a byte
con el checkout fijado por scripts/ci/backend-ref. Se incluye aqui porque el curso
comprueba verificacion_path dentro del repositorio principal de la entrega.
No se importa al bundle del navegador ni sustituye las comprobaciones del servidor.

## Notificaciones e integración externa

`push.service.ts` y `push-transport.ts` son también copias del backend fijado por
`scripts/ci/backend-ref`. Sus originales están en `src/push/` del repositorio
ChatbotBackendLocal. El primero comprueba la sesión, procesa la cola y prepara
el aviso «Venta registrada · Istmania»; el segundo usa la biblioteca `web-push`
para enviar el mensaje cifrado al servicio push del navegador con VAPID.
CI compara ambos archivos con el checkout del servidor y el generador de export
actualiza las copias. No se ejecutan en el frontend ni contienen claves VAPID.
La recepción real en Android está documentada en `docs/avisos-celular.md`.

## Auditoría comercial

`022_comprobantes_auditoria.sql` copia el original
`database/academic/022_comprobantes_auditoria.sql` del backend fijado por
`scripts/ci/backend-ref`. Define `academico.AuditoriaComercial` y los triggers
que registran clientes, ventas y comprobantes dentro de su transacción.
CI contrasta esta copia con el original, normalizando únicamente CRLF/LF.
El generador de export actualiza también la copia. Este SQL es evidencia;
no se ejecuta desde Angular ni modifica la base al publicar el frontend.
