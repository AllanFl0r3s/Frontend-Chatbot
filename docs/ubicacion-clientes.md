# Ubicación de pulperías

08/12/2026. En Crear cliente se puede tomar una ubicación puntual, revisar el
enlace al mapa, ajustar coordenadas o quitarlas. La captura se inicia solo al
pulsar el botón: no se usa watchPosition ni se rastrea en segundo plano. Una
denegación, un timeout o la falta de GPS no impiden crear sin ubicación.

La pantalla informa del permiso, la precisión aproximada y la posibilidad de
guardar sin ubicación. Un punto impreciso muestra un aviso. La ubicación se
guarda en el mismo envío que el cliente, nunca antes de confirmar Guardar.
Se conserva el identificador de solicitud al reintentar los mismos datos;
cambiar coordenadas genera una solicitud distinta.

En el ranking de pulperías aparece la colonia y Ver ubicación; sin coordenadas
se muestra Sin ubicación. El enlace abre OpenStreetMap en una pestaña nueva,
sin cargar mapas ni enviar el punto a ese proveedor antes del clic. El top de
productos y los PDF conservan sus datos comerciales actuales.

Preparación: ejecutar `023_ubicacion_clientes.sql` en DW_ISTMA académica y
publicar el backend de esta función primero. Después actualizar
`scripts/ci/backend-ref` al SHA publicado de ese backend, ejecutar bootstrap CI
y `scripts/export-db-schema.ps1`, revisar y publicar el frontend. La referencia
no se cambia a una rama o un commit que todavía no existe en GitHub.

La política de privacidad describe esta captura opcional. En la réplica usar
coordenadas de ejemplo; no registrar clientes reales de la empresa.

Pruebas: validación numérica y reintentos, constraints SQL, lectura GPS simulada
en Chromium móvil, permiso denegado, creación sin punto, consulta de coordenadas
persistidas, venta del cliente y enlace del ranking, denegación de otra ruta.
Ver `test/e2e/09-client-location.spec.ts` y pruebas unitarias de ClientsService,
MetricsService y ClientFormComponent. No equivalen a una prueba GPS en un móvil
físico ni a una comprobación del despliegue público.
