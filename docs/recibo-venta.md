# Recibo descargable despues de guardar una venta

Preparado el 05/12/2026 en feat/recibo-venta, solo frontend.

La confirmacion ofrece Descargar recibo. Genera un PNG con el logo de Istmania,
numero de registro, pulperia/codigo, fecha/ruta, producto/codigo, unidades,
precio y total. Usa la respuesta confirmada del servidor, no el borrador del
formulario; el total se muestra sin volver a calcularlo. Canvas dibuja el texto
como texto, sin HTML ni consultas externas. El logo se carga del mismo sitio.

El usuario puede descargarlo y adjuntarlo mediante el flujo privado existente.
El enlace Adjuntar comprobante lleva el mes y el ID de la venta; solo selecciona
una venta devuelta en el historial autorizado. El formulario se desplaza a la
vista y enfoca el selector de archivo, tambien al pulsar Adjuntar imagen en la tabla.

Una descarga fallida conserva la venta guardada y permite reintentar; no vuelve
a registrar la operacion. Descargar no guarda automaticamente un comprobante:
este solo se confirma despues de adjuntar y guardar con respuesta del servidor.
PNG de hasta 2 MB y dimensiones menores de 4096, compatible con el validador actual.
Conserva el aviso academico de datos ficticios y no agrega datos de pago.

Validacion local: build cloud aprobado, 53 pruebas Node/Angular, 55 Chromium y
nueve Playwright completos aprobados (59,9 s). El recorrido de venta ahora descarga
el PNG, comprueba formato/tamano, abre el enlace de la venta, verifica formulario
en pantalla, adjunta el archivo real, recarga y descarga el comprobante guardado.
Se inspecciono visualmente el recibo generado con datos ficticios de CI.

No requiere backend, dependencias nuevas ni SQL. Publicar la rama del frontend
por PR; esperar checks verdes antes del merge y Ready en Vercel. Despues repetir
el recorrido publicado antes de confirmar la entrega de semana 8.

Commit: feat: agregar recibo descargable al registrar una venta
