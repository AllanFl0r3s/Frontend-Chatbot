# Export del modulo 3 comprobado

El 04/12/2026 se leyo el ejemplo de la pagina del curso:
https://josuealeman.com/apps/learning/courses/proyecto-graduacion-1/modulo-3/#reto-final

El formato pide generado_at, motor, tablas con nombre/filas/columnas/indices/
relaciones/politicas_rls. Cada columna indica nombre/tipo/pk/nulo; cada FK contiene
columna y referencia tabla.columna. Para SQL Server sin RLS, control_acceso es
servidor y verificacion_path identifica el codigo comprobable de autorizacion.

## Resultado generado desde SQL Server

- Actualización 14/12/2026, después de 028/029: docs/db-export.json contiene **35 tablas del negocio, 54 relaciones FK y 28 tablas con datos**.
- Todas las tablas tienen PK; los indices proceden de sys.indexes y las cantidades
  aproximadas de filas de sys.partitions. No se exportan filas individuales.
- No contiene tablas de usuarios, sesiones, mensajes ni registros de migracion/semilla.
- docs/db-inventory.json conserva el inventario técnico completo: 42 tablas y 56 FK,
  incluidos acceso/chat e infraestructura. No usar esas cifras en Fase 0.
- El origen sigue siendo SQL Server local CI, reconstruido con migraciones reales;
  no se declara una inspeccion directa de Azure ni conteos de sus registros.
- backend-verification/route-access.service.ts es el codigo del servidor copiado
  del backend real; CI comprueba su igualdad con el commit fijado en backend-ref.
  El servidor que lo ejecuta es NestJS en el repositorio hermano, no Angular.

El generador scripts/export-db-schema.ps1 produce ambos archivos y la copia del
control, con consultas de solo lectura y validacion de la marca del fixture.
Las pruebas verifican cantidades, PK, relaciones, indices, tablas con datos y
existencia del archivo de control. La lectura del formato no equivale a haber
iniciado ni aprobado el reto individual del curso.

## Estado de publicacion

Actualización 14/12/2026: el backend `e40830863d3b1526d0191ab411ab257d876cb94a` está confirmado y subido en `feat/completar-menu-comercial`; el pin y los exports del frontend ya se actualizaron desde ese código limpio. Falta confirmar este ajuste del frontend y completar la publicación. Esta ampliación requiere ejecutar 028/029 en DW_ISTMA académica. Los pasos siguientes describen el cambio anterior del 04/12, no sustituyen la guía actual de `consultas-doce-opciones.md`.

Correccion incorporada a feat/metricas-admin-y-export, desde main despues del PR #34.
El autor tambien pidio consultas de todas las rutas para administrador. Publicar
primero feat/metricas-administrador del backend y actualizar backend-ref con ese
commit, no con el cierre anterior 16c0b97. Luego regenerar el export para actualizar
la copia del control y confirmar que no tiene cambios sin commit.
No requiere SQL nuevo ni cambios de usuarios/rutas.

Commit sugerido: feat: agregar filtro de rutas para admin y ajustar el export del curso
