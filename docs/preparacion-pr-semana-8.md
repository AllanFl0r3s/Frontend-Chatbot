# Publicar el primer avance de seguridad

Este avance no cierra toda la entrega de semana 8. Los pendientes estan en
`seguridad.md`. No crear todavia el release semana-8.

## Backend primero

1. Revisar los archivos de `semana-8/seguridad` en ChatbotBackendLocal.
2. Commit sugerido: `feat: agregar supervisor y proteger las operaciones comerciales`.
3. Publicar la rama y abrir PR contra main. No hacer push directo a main.
4. Comprobar pruebas, mezclar y esperar el estado Live en Render.
5. Ejecutar `database/academic/021_CHATBOT_supervisor.sql` en CHATBOT de Azure
   academica, con la cuenta administradora SQL. El script no cambia usuarios ni
   sus rutas. Ya se comprobo en CHATBOT local.

## Frontend despues

1. Copiar el SHA completo del commit de backend que contiene los controles nuevos
   a `scripts/ci/backend-ref`. El valor actual sigue siendo el de la entrega anterior.
   No poner un SHA inventado ni un commit que aun no este publicado en GitHub.
2. Revisar los cambios de Frontend-Chatbot en `semana-8/seguridad`.
3. Commit sugerido: `feat: agregar privacidad y acceso de supervisor`.
4. Publicar la rama, abrir PR, comprobar el pipeline y mezclar. Esperar Ready en Vercel.
5. Con una cuenta de prueba asignada al rol Supervisor y a una ruta, comprobar
   metricas y PDF. No debe mostrar Registrar venta ni Crear cliente. La API debe
   rechazar las altas aunque alguien intente llamar directamente al endpoint.

## Comprobaciones publicas

- `/login`: login real con contrasena, titulo y documento en espanol.
- `/privacidad`: accesible sin sesion, con enlace desde login.
- `/verificacion.txt`: LEARN-CAP-72EA885A, sin HTML de la aplicacion.
- Respuestas HTTPS: nosniff, DENY y HSTS en Vercel y Render.
- Administrador administra; vendedor registra ventas de su ruta; supervisor consulta.
- Sin sesion, las solicitudes de datos privados son rechazadas por el backend.

El siguiente avance debe implementar la carga segura y la auditoria, completar
cinco flujos de pantalla en CI, adaptar el export al modulo 3 y verificar la entrega.
