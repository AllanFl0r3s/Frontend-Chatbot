# Metricas por ruta para administracion

Preparado en feat/metricas-admin-y-export. Todavia no esta publicado.

- Administrador: selector Ruta del reporte, con Todas las rutas o S01-S10.
- El selector se conserva al cambiar de pulperias a productos vendidos.
- Descargar PDF usa el alcance del resultado visible; editar el selector sin
  consultar no cambia los datos que se exportan.
- Vendedor y supervisor no muestran selector y mantienen su propia ruta. La API
  rechaza el alcance global aunque se intente enviar manualmente.
- Solo cambia consulta de reportes: no concede escrituras globales ni comprobantes
  de otras rutas, ni asigna rutas a las cuentas existentes.

## Publicacion, backend primero

1. Backend feat/metricas-administrador: commit, PR, checks y merge. Esperar Live.
2. Backend PR #9 ya integrado. La correccion del PR #35 fija backend-ref al commit
   publicado a4f0b5713ccdd487142fd52ed37bc673e31ebccd y regenera el export desde el
   mismo codigo confirmado. El valor anterior 16c0b97 causo el primer fallo de CI.
3. Regenerar con PowerShell:

   ./scripts/export-db-schema.ps1 -BackendDirectory <carpeta-del-backend>

   El backend debe estar en el commit publicado. El export marca si el control
   del servidor tiene cambios sin commit y bloquea el release hasta regenerarlo
   desde codigo confirmado. No requiere nuevas migraciones.
4. Commit frontend, Publish branch, PR, todos los checks verdes, merge y Ready.
5. Probar administrador sin ruta: ambas vistas, filtro individual, total y PDF.
   Repetir vendedor/supervisor y terminar los recorridos publicos pendientes.

Este commit tambien corrige el export exacto del modulo 3: 22 tablas comerciales,
29 relaciones y 19 tablas con datos al generarlo; no cuenta tablas de acceso ni
infraestructura. El inventario completo queda separado en db-inventory.json.

Validacion local: backend 305 Jest/build, cuatro integraciones SQL; frontend
53 unitarias, 55 Chromium/build y nueve casos Playwright completos aprobados.
Capturas de escritorio/movil y PDF de ambas vistas inspeccionados. No constituye
validacion de esta funcion en produccion: el despliegue sigue pendiente.

Commit: feat: agregar filtro de rutas para admin y ajustar el export del curso
