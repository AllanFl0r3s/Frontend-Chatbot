# Semana 10: preparación de la demostración y documentación

Iniciada el 16 de diciembre de 2026. Estado actualizado el 19/12: manual, README y presentación publicados en main; tres roles comprobados y cierre de versión académica documentado, con pendientes externos explícitos.

Se revisó el manual anterior de 19 páginas y se elaboró una edición de demostración con las doce consultas, perfiles de vendedor/supervisor/administrador, registro de venta, descuento de inventario central, descarga y carga de comprobantes, métricas y PDF, ubicación opcional, avisos push, panel CSV y auditoría. La versión de repositorio está en [manual.md](../manual.md); el PDF se entrega como copia nueva y no reemplaza el original.

Se preparó [un recorrido de cuatro pasos con URLs y guion](../guion-demostracion.md). El README enlaza los documentos actuales y distingue los registros ficticios de una integración empresarial pendiente. Se conservan los hechos y estados históricos de las entregas previas.

## Estado de entrega

Las tres cuentas publicadas se comprobaron el 19/12: administrador, vendedor S01 y supervisor S05. Las contraseñas se entregan por un canal privado. La presentación y el README se integraron en main mediante los PR #53 y #54, con comprobaciones aprobadas. El cierre técnico incluye estas notas, el estado de entrega y la etiqueta semana-10 sobre una versión revisada; la existencia y el commit de la etiqueta se comprueban en GitHub.

Pendientes para acreditar la entrega completa:

- Realizar la auditoría final de la plataforma universitaria y responder sus preguntas. No se promete una nota ni se acredita esa auditoría con pruebas locales.
- Entregar las credenciales de demostración al docente por un canal privado.

Para la exposición se conserva el guion del recorrido y las capturas ilustrativas. La revisión de las tres cuentas no se declara como un nuevo ensayo completo de las doce opciones ni de todas las operaciones de escritura.

Los requisitos de commits y días distintos deben comprobarse al publicar. No se alteran fechas ni se generan commits para simular actividad.

## Export desde Azure, 19/12/2026

Después de publicar la etiqueta inicial semana-10, el responsable recuperó el acceso al portal y conectó manualmente el editor SQL de DW_ISTMA. Se confirmó el nombre de la base mediante SELECT DB_NAME(). La consulta de los catálogos sys terminó correctamente a las 20:13:54 de Honduras y produjo un CSV con 16 fragmentos ordenados. No se ejecutaron operaciones de escritura ni se consultaron filas individuales.

Se generó docs/db-export.json desde ese resultado: 35 tablas del esquema academico, 54 relaciones, claves primarias, columnas, índices y cantidades aproximadas. Se validaron todas las referencias y pasaron las cinco comprobaciones existentes de configuración y formato de export. El CSV original, su huella y el export CI anterior se conservan en docs/evidencias/semana-10/. La verificación del control de acceso corresponde al backend fijado e408308 y coincide con el archivo de ese repositorio, sin cambios pendientes en src o database.

Se actualizaron README, estado de entrega y notas para retirar el bloqueo de Azure de los pendientes actuales. El inventario técnico db-inventory.json sigue siendo el inventario CI de dos bases; no se renombra como una inspección de CHATBOT en Azure. La etiqueta inicial semana-10 conserva su commit anterior a esta extracción.

## Cierre de la versión académica, 19/12/2026

Se prepararon el [estado de entrega](../entrega-semana-10.md) y las [notas de semana-10](../releases/semana-10.md). Al iniciar esta revisión, main tenía 136 commits en 24 fechas distintas y 39 commits en los últimos diez días. El pipeline de main para 77b7126 estaba aprobado.

Se verificaron en la aplicación publicada el acceso administrativo a usuarios y métricas de todas las rutas, el acceso del vendedor a métricas de S01 y el acceso del supervisor a métricas de S05. La navegación directa del vendedor a /users lo devolvió al chat; el intento del supervisor de abrir /sales/new lo devolvió a métricas. Su menú solo ofrecía chat y métricas. El responsable ingresó manualmente en cada cuenta. Las credenciales permanecen fuera del repositorio y no se modificaron roles, contraseñas ni rutas para forzar las pruebas.

Se observó un rechazo de autorización al portal de Azure después del inicio de sesión. El responsable reportó el mismo problema desde otra computadora y una solicitud sin respuesta a soporte de Unitec. No se cambió la procedencia declarada del export CI ni se modificaron permisos de Azure.

El backend respondió con estado de salud correcto después de sondeos iniciales sin respuesta en treinta segundos. Se observaron ejecuciones anteriores fallidas del monitor externo. Después, la ejecución 50567699882 terminó correctamente y cerró automáticamente la alerta #50 el 19/12 a las 19:58 de Honduras. No se atribuye una causa no comprobada a los fallos anteriores. Las consultas autenticadas de usuarios y métricas sí devolvieron datos en esta sesión. No se presenta esta revisión como una nueva ejecución de las doce opciones ni como auditoría universitaria aprobada.

## Manual ilustrado

Se amplió el manual a 18 páginas con 15 capturas y pies de imagen que explican la acción y el resultado esperado. Las imágenes están en docs/assets/manual-demo/ y se referencian desde docs/manual.md. Se capturaron acceso, menú, venta, comprobantes, métricas, panel y auditoría sobre el entorno CI local; los ejemplos visuales del chat utilizan respuestas ficticias controladas. No se presentan como evidencia nueva de producción.

Los recorridos locales de métricas, venta/comprobante, auditoría y panel pasaron; los datos de las ventas creadas por los recorridos se limpian con sus rutinas de prueba. Se revisó la edición PDF página por página. Se conserva el manual original de la universidad y la primera edición de texto.

## Pulido final del README y las promociones, 17/12/2026

Se reorganizó el README alrededor del producto actual: doce opciones, operaciones de venta y comprobantes, roles, capturas, recorrido, tecnologías y documentación. El texto anterior se conservó en docs/historial/readme-anterior-2026-12-17.md para evitar mezclar pendientes históricos con el alcance vigente.

La descripción heredada “Futura, no debe mostrarse en noviembre” se presenta como “Promoción de diciembre de demostración” en las respuestas del bot y tarjetas. Es un ajuste de presentación del frontend: conserva fechas, condiciones, importes y reglas de elegibilidad de la fuente. Los mensajes escritos por el usuario no se sustituyen y el escape de HTML se mantiene.

Validación del ajuste: 75 unitarias de frontend en Node, tipado E2E, cinco comprobaciones de configuración de seguridad/export y compilación cloud correctas. El recorrido visual de promociones, cartera, visitas, historial, cotizaciones y cobros pasó en tamaños de PC y móvil. La revisión funcional previa de este día había aprobado 391 pruebas del backend y 15 recorridos E2E completos; no se repitió toda esa batería para un cambio de etiqueta.

Se observó el commit local del propietario 9f41850 con el manual y sus imágenes. La reorganización del README y este ajuste de texto quedan como cambios posteriores pendientes de commit/publicación. No se creó el release semana-10 ni se modificó la base de Azure.

## Corrección de auditoría de dependencias, 19/12/2026

El PR #53 falló en `npm audit --audit-level=critical`, antes de ejecutar las pruebas del frontend. La versión transitiva Vite 7.3.7 estaba afectada por [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7). Se fijó Vite 7.3.8 mediante `overrides` y se actualizó el lockfile, conservando Angular 20 y la comprobación de seguridad del pipeline.

La auditoría local con el umbral del pipeline terminó correctamente, sin vulnerabilidades críticas. Persisten avisos de otras severidades que requieren una revisión separada; no se declara el árbol libre de vulnerabilidades. Pasaron 75 unitarias, tipado E2E y las comprobaciones de seguridad, export y configuración cloud.

## Presentación del producto, 19/12/2026

El PR #53 se fusionó después de aprobar las ocho comprobaciones de GitHub, incluidos los recorridos E2E con SQL. Se preparó una presentación editable de once diapositivas con notas del expositor y una copia visual pública en docs/presentacion.md, enlazada desde el README. Incluye las doce consultas, roles, venta, comprobante, métricas, cotizaciones, arquitectura y alcance de la integración empresarial. Las capturas proceden del entorno local y se identifican como ilustraciones con datos ficticios.

La presentación se revisó diapositiva por diapositiva. Este avance no crea el release semana-10 ni acredita la auditoría universitaria, las cuentas de demostración desplegadas o una nueva exportación desde Azure.
