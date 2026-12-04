# Publicar el cierre de semana 8

Guia vigente: [entrega-semana-8.md](entrega-semana-8.md).
Supervisor, comprobantes, auditoria y menu lateral ya llegaron a main.

## Backend

Titulo: fix: respetar la configuracion de OpenAI en la moderacion

La moderacion del fallback ya no envia mensajes a OpenAI cuando la integracion
esta desactivada. Activada conserva el rechazo de contenido marcado.
Validacion local: 301 pruebas Jest y build aprobados. No requiere SQL nuevo.
Publicar la rama semana-8/control-ia por PR y esperar Live en Render.

## Frontend

Titulo: feat: preparar la entrega de seguridad y validar el esquema de datos

Agrega export de 29 tablas/31 relaciones, actualiza modelo y evidencia de seguridad.
El chat muestra HTML recibido como texto. Incorpora escaneo de secretos y workflow
manual de release semana-8. Cinco recorridos identificados con pantalla y codigo.

Antes del commit, actualizar scripts/ci/backend-ref con el SHA completo del backend
publicado. Publicar semana-8/cierre-entrega por PR; esperar CI verde y Ready.
Despues completar las pruebas HTTPS y el formato JSON antes de publicar el release.
