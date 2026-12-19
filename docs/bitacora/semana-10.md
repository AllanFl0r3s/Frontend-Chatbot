# Semana 10: preparación de la demostración y documentación

16 de diciembre de 2026. Estado: documentación preparada localmente; entrega final aún en preparación.

Se revisó el manual anterior de 19 páginas y se elaboró una edición de demostración con las doce consultas, perfiles de vendedor/supervisor/administrador, registro de venta, descuento de inventario central, descarga y carga de comprobantes, métricas y PDF, ubicación opcional, avisos push, panel CSV y auditoría. La versión de repositorio está en [manual.md](../manual.md); el PDF se entrega como copia nueva y no reemplaza el original.

Se preparó [un recorrido de cuatro pasos con URLs y guion](../guion-demostracion.md). El README enlaza los documentos actuales y distingue los registros ficticios de una integración empresarial pendiente. Se conservan los hechos y estados históricos de las entregas previas.

## Pendientes para acreditar semana 10

- Confirmar y probar una cuenta publicada por cada rol; entregar credenciales por un canal privado.
- Ensayar el recorrido en producción con las pantallas actualizadas y guardar evidencia de lo observado.
- Integrar en main la presentación del producto preparada el 19/12 y enlazada desde el README.
- Verificar si el export existente cumple la exigencia del docente de base real: su fuente declarada es SQL CI aislado. Si exige la base desplegada, regenerarlo desde la réplica académica de Azure, sin usar datos de la empresa.
- Publicar los documentos mediante commit y PR, completar CI y preparar el release o etiqueta semana-10 después de las verificaciones. No se creó ese release en este avance.
- Realizar la auditoría final de la plataforma universitaria. No se promete una nota ni se acredita esa auditoría con pruebas locales.

Los requisitos de commits y días distintos deben comprobarse al publicar. No se alteran fechas ni se generan commits para simular actividad.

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
