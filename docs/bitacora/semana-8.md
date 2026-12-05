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

## Comprobacion publica y formato exacto del modulo 3

El autor publico backend PR #8 (main 16c0b97) y frontend PR #34 (main 3dce95a).
Se comprobo CI main aprobada y estado Vercel success para ese commit. HTTP publico
repetido: login 200 en 380 ms, health 200 en 247 ms, tres cabeceras y respuestas
401 de usuarios/auditoria/historial sin sesion.

En Brave se observo auditoria de ventas #620/#621 y comprobante #620 de S01.
Administrador abierto sin ruta: metricas rechaza correctamente el acceso. No se
asigno una ruta ni se cambiaron permisos para forzar la prueba; vendedor/supervisor
siguen pendientes de sesion disponible.

Se encontro el ejemplo exacto en la pestaña del curso. El JSON anterior no tenia
los campos en español ni los conteos de filas/indices exigidos. Se corrigio el
generador, sin escribir datos en SQL: docs/db-export.json ahora tiene 22 tablas
del negocio, 29 relaciones y 19 tablas con datos. Todas tienen PK e indices reales.
El inventario tecnico de 29 tablas/31 FK se conserva en docs/db-inventory.json.
No se cuenta autenticacion ni infraestructura para los minimos de negocio.

Se incluye copia verificable del control de rutas del backend; CI comprueba
igualdad con el backend fijado por SHA. Tres tests de integridad/formato/release
y la comprobacion de igualdad aprobaron. Rama fix/formato-export-semana-8 preparada,
sin commit ni publicacion automatica. El reto individual no se inicio.

## Metricas de todas las rutas para administrador

El autor pidio ampliar los reportes del administrador despues de comprobar que
su cuenta no tenia ruta. Se preparo el alcance de lectura de todas las rutas o
una seleccionada, sin ampliar altas de clientes/ventas ni acceso a comprobantes.
Vendedor y supervisor conservan su asignacion. PDF revalida permisos y exporta
el filtro del resultado visible, incluso si el selector fue editado sin consultar.

Backend feat/metricas-administrador: 305 pruebas Jest, build y cuatro integraciones
HTTP/JWT/SQL aprobadas. Se comprobo administrador sin ruta, totales globales/per-ruta
y 403 de vendedor/supervisor al pedir ALL. Frontend feat/metricas-admin-y-export:
53 unitarias, 55 Chromium y build cloud aprobados. Playwright completo: nueve casos
aprobados en 39,1 segundos. Se corrigio el fixture del caso nuevo para crear su
venta en la fecha fija de CI, sin depender de semillas posteriores al 27/11.

Capturas de escritorio/movil y PDF de ambos reportes inspeccionados, con logo,
identidad del administrador y alcance Todas las rutas. Gitleaks sobre archivos
actuales: cero hallazgos en 227 frontend y 213 backend al momento del escaneo.

Este nuevo cambio no esta publicado. Falta commit/PR/Live del backend; despues
actualizar backend-ref y regenerar export desde ese commit confirmado antes del
commit/PR/Ready del frontend. El release bloquea un control de servidor sin commit
o una referencia distinta. No requiere SQL nuevo. Las pruebas publicas pendientes
siguen pendientes y no se creo el release automaticamente.

## Sincronizacion del backend del PR #35

El run push 47436371067 fallo en check-backend-verification antes de ejecutar
las integraciones: backend-ref aun apuntaba a 16c0b97, anterior a resolveReport.
No fue un fallo de conexion a Azure. Backend PR #9 ya esta mezclado; su commit
a4f0b5713ccdd487142fd52ed37bc673e31ebccd esta publicado y contiene la funcion.

Se actualizo backend-ref a ese commit y se regeneraron export/inventario desde
el mismo codigo confirmado. El marcador serverControlUncommitted ahora es false.
Comprobacion de igualdad del control y los tres tests de export/release aprobados.
Falta commit/push del ajuste en el mismo PR #35 para repetir los checks remotos.
No requiere nuevas migraciones ni cambios adicionales en el backend.

## Fixture limpio del pipeline de metricas

El run 47437020095 ya aprobo la referencia y la igualdad del backend, pero fallo
en la integracion de metricas: el total global no superaba al de S08. La base nueva
del runner solo tenia ventas en esa ruta; el entorno local tambien tenia datos S01.
La prueba dependia de esos datos previos sin declararlos en la preparacion de CI.

Se agrego una venta ficticia minima de S01 al bootstrap exclusivo de CI, idempotente,
fechada 15/11/2026. El producto se resuelve por la vista y su codigo publico, no
suponiendo que el SKU interno coincide con el alias PT. La preparacion verifica
ventas de S01 y S08 antes de continuar. No modifica Azure ni datos publicados.

Para comprobarlo se crearon dos bases locales nuevas y marcadas, con nombres
temporales; se aplico el bootstrap dos veces y la semilla aparecio una sola vez.
Las cuatro integraciones del pipeline aprobaron contra esas bases desde cero.
El adaptador del experimento solo cambia los nombres de las bases CI y conserva
las marcas/guardas. Las bases temporales se eliminan tras la comprobacion.

Tambien se repitieron los nueve casos Playwright contra otro par de bases nuevas:
nueve aprobados en 42,1 segundos. Esto evita validar solo con datos acumulados
del entorno local. El runner de GitHub debe confirmar el cambio despues del push;
no se afirma que ese nuevo run remoto ya haya aprobado.

## Recibo de venta del 05/12/2026

El autor confirmo una venta de Plata reflejada en metricas y que el selector de
comprobante funcionaba al bajar al final de la pagina. Pidio generar un recibo
para descargar y adjuntar. Se preparo solo en frontend, rama feat/recibo-venta.

La confirmacion genera PNG con logo y datos confirmados de la venta. No recalcula
el total ni transmite datos a proveedores externos. Adjuntar comprobante abre
la venta correspondiente y desplaza/enfoca la carga para evitar que quede oculta
debajo de la lista. Se mantiene la validacion y autorizacion existentes del servidor.

Build cloud, 53 unitarias, 55 Chromium y nueve Playwright aprobados. El caso de venta
descarga el recibo, adjunta ese archivo real, recarga y recupera el comprobante de SQL.
PNG inspeccionado visualmente: 1000 px de ancho, 118300 bytes en el caso de prueba.
No requiere SQL ni cambios de backend; falta commit/PR/checks/Ready y prueba publica.
El release sigue pendiente de completar los recorridos publicos restantes.
