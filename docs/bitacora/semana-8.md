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

## Correccion del primer pipeline

Correccion del pipeline del 03/12: el run 47206396133 aprobo backend, preparacion
SQL y metricas con SQL real, pero fallo en cuatro pruebas de Supervisor del navegador
por NG0908 (faltaba configurar Angular sin Zone.js en el TestBed). Se agrego
`provideZonelessChangeDetection()` al spec. La misma orden del pipeline con CI=true
aprobo localmente las 42 pruebas de Chromium; las 40 pruebas Node/Angular tambien
aprobaron. El autor publico el ajuste y la captura posterior mostro el check de
push aprobado y el de pull_request en progreso. Esa captura no certifica por si
sola el merge y el recorrido publico final.

## Segundo avance: comprobantes y auditoria

Implementado en `semana-8/comprobantes-auditoria`, sin commits ni publicacion automatica:

- Mis ventas permite adjuntar PNG/JPG de hasta 2 MB, conservarlo en SQL y descargarlo
  con autenticacion. Se comprueba creador, ruta vigente, MIME, extension, firma y
  decodificacion; se genera un PNG nuevo sin metadatos originales.
- Auditoria comercial de clientes nuevos, ventas y comprobantes mediante triggers
  dentro de la transaccion. Vista para administrador con filtros y paginacion.
- Migracion 022 para DW_ISTMA y verificador SQL de IDs, tamanos y eventos. Aplicada
  y repetida solo en fixture local aislado; no ejecutada automaticamente en Azure.
- UI con la marca azul, accesos desde chat y administracion; politica de privacidad
  actualizada. Las dos pantallas privadas no consultan datos durante SSR sin token.
- Dos recorridos Playwright adicionales: comprobante con recarga/descarga/logout y
  auditoria con filtros/logout y rechazo de Supervisor. Ahora hay cinco recorridos
  de pantalla y dos integraciones HTTP en Playwright.

El alcance, controles y limites estan en [comprobantes-auditoria.md](../comprobantes-auditoria.md).

Validacion final local de este segundo avance:

- Backend: build y 298 pruebas Jest aprobadas; npm audit al nivel critical aprobado
  (permanecen 20 avisos moderados). Sharp 0.35.6 y lockfiles npm/pnpm sincronizados;
  frozen-lockfile aprobado y dependencias Linux incluidas para CI y Render.
- Integraciones SQL del pipeline: cuatro aprobadas (metricas HTTP, top de productos,
  ventas y comprobantes/auditoria), sin omisiones. Incluyen archivos de mas de 8 KB,
  aislamiento entre cuentas, revocacion de ruta, SQL limitado, paginacion y rollback.
- Frontend: build cloud, 44 pruebas Node/Angular, 46 pruebas en Chromium y dos de
  configuracion de seguridad aprobadas. Quedan advertencias de tamano de estilos.
- Playwright completo: siete pruebas aprobadas, cinco con recorridos de pantalla
  y dos de integracion HTTP. API, JWT y SQL reales en las bases CI aisladas.
- Se inspeccionaron capturas de comprobantes y auditoria en escritorio y movil.
  Las tablas se desplazan dentro de su contenedor y tienen una indicacion visible
  en movil. No se publico informacion real de clientes.

La ejecucion remota de esta rama y las pruebas en produccion quedan pendientes
de los commits, SHA del backend, PR, migracion de Azure y despliegue del autor.

## Navegacion lateral del 04/12/2026

Se preparo `mejora/menu-lateral` desde main para sustituir los enlaces superiores
por un panel izquierdo desplegable. Se comparte entre chat, administracion y
las pantallas comerciales, con las opciones de administrador, vendedor y supervisor.
El cierre de sesion tambien se centralizo y conserva la confirmacion del servidor.
Se retiraron las cabeceras y estilos duplicados. No cambia API, SQL ni permisos.

El panel admite Escape, clic exterior, teclado con foco contenido y retorno al
boton Menu. Las pruebas existentes navegan a traves del panel y conservan sus
comprobaciones de cartera, ventas, PDF, comprobantes y auditoria.

Build cloud, 50 pruebas Node/Angular, 52 de navegador y ocho casos Playwright
aprobados localmente. Capturas de los tres perfiles inspeccionadas; comprobado
ancho de 320 px y pagina activa aun con filtros en URL. Ver
[menu-lateral.md](../menu-lateral.md). Pendientes commit, PR y despliegue del autor.

## Pendientes de publicacion y entrega

El autor publico el avance de comprobantes y auditoria. Su captura de produccion
mostro una venta nueva, #620 de S01, en Auditoria comercial y despues el selector
de imagen. Aun falta confirmar el guardado y recuperacion del archivo en HTTPS y
completar las comprobaciones publicas de los tres roles.

Para este nuevo menu solo falta publicar el frontend. Siguen pendientes el export
del modulo 3, la revision final de secretos/historial y entrega, y el release semana-8.

## Autoria y herramientas

El autor definio el alcance y aprobo el rol Supervisor. Se utilizo Codex para la
revision, implementacion y pruebas locales. El autor debe revisar los cambios,
explicar sus controles y confirmar las pruebas publicas con las cuentas de evaluacion.


## Cierre preparado el 04/12/2026

Actualiza los pendientes historicos anteriores. Menu lateral en main por PR #33
(dff859a); backend de comprobantes en main (109a66c). CI sigue fijado a 56a248f
hasta publicar la nueva correccion de moderacion y copiar su SHA.

- Export de metadatos reales de SQL Server local CI: 29 tablas, 22 comerciales,
  cinco de acceso/chat, dos de infraestructura, 31 FK. Sin filas/credenciales.
  Mermaid y diccionario actualizados. Generador de solo lectura con marca de CI.
- El modulo 3 remite a un ejemplo JSON no incluido en el fragmento recibido;
  integridad comprobada, formato exacto del importador aun sin certificar.
- Gitleaks 8.30.1 con checksum verificado: cero hallazgos en ambos historiales.
- npm audit: cero criticas; frontend una alta/diez moderadas; backend veinte moderadas.
- HTTPS: login 394 ms, health 500 ms en esta medicion. Nosniff, DENY, HSTS,
  token, titulo/es/viewport. Tres API privadas devuelven 401 sin sesion.
  Navegador publico comprobo politica y cuatro redirecciones al login.
- Frontend main: 78 commits en 15 dias, 30 commits de codigo sin merge recientes,
  3415 lineas agregadas fuera de docs/Markdown/locks; backend 38 commits en 13 dias.
  No se suman repositorios ni se cambian fechas.
- Moderacion corregida: no llama OpenAI en modo desactivado. Tres pruebas nuevas;
  301 Jest y build aprobados. Requiere PR del backend, sin migracion.
- Escape de HTML antes del resaltado en chat. 51 unitarias frontend y dos de
  seguridad aprobadas; dos pruebas nuevas de integridad/export y bloqueo de release.
- Build cloud y 53 pruebas Chromium aprobados despues del escape. Cuatro
  integraciones HTTP/JWT/SQL reales del pipeline aprobadas con el backend corregido,
  sin omisiones. Persisten las advertencias de tamano de estilos conocidas.
- Playwright completo repetido con ambas correcciones: ocho casos aprobados en
  40,3 segundos, incluidos los cinco recorridos comerciales y el menu por rol.
  Escaneo adicional de los archivos actuales, incluidos nuevos sin commit: cero
  hallazgos en 219 archivos frontend y 212 backend.
- Guia de cinco recorridos, evidencia y workflow manual de release preparados.
  No se creo release ni se afirmo nueva evidencia autenticada en produccion.

Ramas: backend semana-8/control-ia y frontend semana-8/cierre-entrega. Faltan
PR/Live, SHA backend, PR/CI/Ready frontend, pruebas publicas finales y formato JSON.
Pasos en [entrega-semana-8.md](../entrega-semana-8.md).
