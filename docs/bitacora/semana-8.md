# Semana 8: seguridad de la aplicacion

Fecha del avance: 3 de diciembre de 2026. Estado: trabajo local en
`semana-8/seguridad`; entrega y publicacion pendientes.

## Cambios de este avance

- Revision inicial de las cinco amenazas, con limites y controles en `docs/seguridad.md`.
- Cabeceras de seguridad en Vercel y middleware de Nest para respuestas normales y errores.
- Politica publica en `/privacidad`, enlazada desde el login.
- Idioma `es`, titulo de la app y token LEARN-CAP-72EA885A en meta y `/verificacion.txt`.
- Rol Supervisor acordado con el autor: reportes de su ruta sin altas comerciales.
  SQL 021 para CHATBOT, control del servidor y navegacion Angular preparados.
- Dependencias actualizadas dentro de sus rangos compatibles; lockfiles npm y pnpm
  sincronizados. Se conserva el control de vulnerabilidades criticas en CI.

## Validacion

Comprobaciones locales de este avance:

- Backend: build aprobado, 276 pruebas Jest aprobadas.
- Frontend: 40 pruebas Node/Angular y 2 de configuracion de seguridad aprobadas;
  build cloud aprobado con advertencias existentes de tamano de estilos.
- Playwright: cinco pruebas existentes aprobadas contra API/JWT/SQL de fixture
  aislado. Tres recorren pantallas; dos prueban integracion HTTP.
- Privacidad: comprobacion adicional en navegador, sin sesion, escritorio y movil;
  token estatico correcto y supervisor redirigido de altas comerciales a metricas.
  Esta comprobacion visual intercepta la API y no sustituye el recorrido publico.
- npm audit despues de actualizar: frontend 0 criticas, 1 alta y 10 moderadas;
  backend 0 criticas, 0 altas y 20 moderadas. El aviso alto restante corresponde a tar.
- Lockfile pnpm importado desde npm y comprobado con frozen-lockfile.
- SQL 021 aplicado y repetido en CHATBOT local: conserva un unico rol Supervisor;
  no se modificaron cuentas ni se ejecuto en Azure.
- HttpClient utiliza fetch tambien en SSR; los cinco tests y el build cloud
  aprobaron despues de este ajuste.
- Inventario local de SQL: 5 tablas en CHATBOT y 23 en DW_ISTMA. No se publicaron
  filas ni credenciales; el export del modulo 3 sigue pendiente.

Los controles y limites de la revision estan en `../seguridad.md`.
No se equipara un build local con un pipeline remoto aprobado. No se han creado
commits, merge, etiqueta ni release automaticamente.

## Pendiente

Correccion del pipeline del 03/12: el run 47206396133 aprobo backend, preparacion
SQL y metricas con SQL real, pero fallo en cuatro pruebas de Supervisor del navegador
por NG0908 (faltaba configurar Angular sin Zone.js en el TestBed). Se agrego
`provideZonelessChangeDetection()` al spec. La misma orden del pipeline con CI=true
aprobo localmente las 42 pruebas de Chromium; las 40 pruebas Node/Angular tambien
aprobaron. Falta publicar este ajuste y comprobar la nueva ejecucion en GitHub.

Carga segura de archivos; bitacora de auditoria en la app; export del modulo 3;
completar cinco recorridos de interfaz; aplicar el rol en la replica, publicar
primero backend y luego frontend con su SHA actualizado; comprobacion HTTPS y
release semana-8 al cerrar la entrega.

## Autoria y herramientas

El autor definio el alcance y aprobo el rol Supervisor. Se utilizo Codex para la
revision, implementacion y pruebas locales. El autor debe revisar los cambios,
explicar sus controles y confirmar las pruebas publicas con las cuentas de evaluacion.
