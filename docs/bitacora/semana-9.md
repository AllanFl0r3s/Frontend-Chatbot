# Bitácora · Semana 9

10 de diciembre de 2026. Trabajo preparado en las ramas `semana-9/app-mercado`, pendiente de commit y publicación.

Se agregó el panel del administrador con la cifra de ventas, unidades, embudo por clientes y exportación CSV. Se preparó la instalación de la aplicación en Android y iPhone, la apertura sin conexión y la exclusión de las respuestas privadas de la caché. Se corrigió el archivo de entrada de la app estática (`index.csr.html`), detectado al probar la recarga sin internet.

La foto del login pasó de 1,975,939 a 60,124 bytes; en la medición local el total de recursos bajó de 2,366,575 a 461,305 bytes. No es una medición de teléfono físico. Se añadieron metadatos de publicación, iconos, enlace para saltar al contenido y estados claros de conexión/carga.

En el backend se prepararon una cola transaccional de avisos de venta, el envío con Brevo y reintentos limitados. El proveedor está simulado en las pruebas; falta un correo real recibido. Se incorporaron logs JSON, agrupación de errores y monitor externo con alertas. La venta no se revierte si falla el envío del aviso.

Se ejecutó una restauración local real de las dos bases CI, con verificación de integridad y coincidencia del comprobante binario. Falta la restauración separada en Azure, instalación en ambos teléfonos y habilitar/verificar los servicios externos. Consultar `docs/operacion.md` y `docs/entrega-semana-9.md`; no declarar esas pruebas como hechas hasta realizarlas.

Validación local completada: 329 pruebas del backend, 58 unitarias del frontend en Node, 60 en navegador, 6 integraciones con SQL y 12 recorridos completos. También pasaron las pruebas del build público, PWA real sin conexión y protección de rutas. Resultados y límites en `docs/evidencias/semana-9/validacion-local.json`.


## Corrección y avisos · 12/12/2026

Se reprodujo y corrigió el fallo del ranking de pulperías con una cuenta SQL de permisos mínimos. Se preparó la migración 027, tarjetas de pulperías para móvil y recuperación ante consultas que superan 20 segundos. Se agregó Web Push con permiso explícito, registro por dispositivo/sesión y cola transaccional por venta; la migración 026 y los controles quedan en `docs/avisos-celular.md`. Las pruebas del proveedor son simuladas: falta recibir el aviso real después de publicar y configurar Render. La prueba física de iPhone se declara pendiente por falta de dispositivo; Android cubre el teléfono real que pide el enunciado.
