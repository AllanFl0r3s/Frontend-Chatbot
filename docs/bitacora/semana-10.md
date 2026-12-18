# Semana 10: preparación de la demostración y documentación

16 de diciembre de 2026. Estado: documentación preparada localmente; entrega final aún en preparación.

Se revisó el manual anterior de 19 páginas y se elaboró una edición de demostración con las doce consultas, perfiles de vendedor/supervisor/administrador, registro de venta, descuento de inventario central, descarga y carga de comprobantes, métricas y PDF, ubicación opcional, avisos push, panel CSV y auditoría. La versión de repositorio está en [manual.md](../manual.md); el PDF se entrega como copia nueva y no reemplaza el original.

Se preparó [un recorrido de cuatro pasos con URLs y guion](../guion-demostracion.md). El README enlaza los documentos actuales y distingue los registros ficticios de una integración empresarial pendiente. Se conservan los hechos y estados históricos de las entregas previas.

## Pendientes para acreditar semana 10

- Confirmar y probar una cuenta publicada por cada rol; entregar credenciales por un canal privado.
- Ensayar el recorrido en producción con las pantallas actualizadas y guardar evidencia de lo observado.
- Publicar la presentación del producto y enlazarla desde el README. El guion escrito no se declara como presentación ya publicada.
- Verificar si el export existente cumple la exigencia del docente de base real: su fuente declarada es SQL CI aislado. Si exige la base desplegada, regenerarlo desde la réplica académica de Azure, sin usar datos de la empresa.
- Publicar los documentos mediante commit y PR, completar CI y preparar el release o etiqueta semana-10 después de las verificaciones. No se creó ese release en este avance.
- Realizar la auditoría final de la plataforma universitaria. No se promete una nota ni se acredita esa auditoría con pruebas locales.

Los requisitos de commits y días distintos deben comprobarse al publicar. No se alteran fechas ni se generan commits para simular actividad.

## Manual ilustrado

Se amplió el manual a 18 páginas con 15 capturas y pies de imagen que explican la acción y el resultado esperado. Las imágenes están en docs/assets/manual-demo/ y se referencian desde docs/manual.md. Se capturaron acceso, menú, venta, comprobantes, métricas, panel y auditoría sobre el entorno CI local; los ejemplos visuales del chat utilizan respuestas ficticias controladas. No se presentan como evidencia nueva de producción.

Los recorridos locales de métricas, venta/comprobante, auditoría y panel pasaron; los datos de las ventas creadas por los recorridos se limpian con sus rutinas de prueba. Se revisó la edición PDF página por página. Se conserva el manual original de la universidad y la primera edición de texto.
