# Seguridad de la replica academica

Revision: 04/12/2026. Repositorios Frontend-Chatbot y ChatbotBackendLocal.
Estado y pasos de cierre en [entrega-semana-8.md](entrega-semana-8.md).
Se distingue implementacion, prueba local y comprobacion publica. Release pendiente.

## Cinco amenazas revisadas

| Amenaza | Hallazgo | Control y codigo del backend, salvo indicacion | Comprobacion y limite |
|---|---|---|---|
| Datos ajenos y elevacion de rol | Era necesario separar Supervisor y no confiar en rutas/roles enviados por el navegador. | JwtStrategy consulta cuenta/rol/sesion vigentes; AdminGuard, OperationalWriterGuard y RouteAccessService comprueban permisos. SQL revalida ruta/propiedad de venta. Registro publico fija rol 2. | HTTP/SQL prueban otra cuenta, ruta revocada y supervisor. API publica devuelve 401 sin sesion. Falta recorrido HTTPS autenticado de los tres roles. |
| Inyeccion SQL y entradas manipuladas | Las altas requieren validar cantidades, centavos, campos ajenos y reintentos. | SalesService y ClientsService enlazan parametros y validan; procedimientos SQL con idempotencia. IA no produce SQL ejecutable. | Pruebas de cantidades, precios, rutas, pagos y rollback. Existen interpolaciones heredadas de limites/objetos internos de configuracion: no se certifica formalmente cada consulta heredada. |
| XSS y robo/reutilizacion de sesion | JWT en localStorage: XSS podria leerlo. Chat usaba innerHTML con sanitizacion Angular para resaltar importes. | Ahora ChatComponent.formatMessage escapa HTML antes de resaltar. Sin bypassSecurityTrustHtml. Bcrypt, caducidad, sesion SQL, huella de credenciales y logout con revocacion. | Nueva prueba img/script y formato monetario aprobada; revocacion probada. Escape nuevo pendiente de publicar. No se migro a cookies HttpOnly. |
| Archivos maliciosos o ajenos | Faltaba carga privada con validacion del contenido. | receipt-image.ts: 2 MB, PNG/JPG, extension/MIME/firma, 4096 px/lado, una imagen. Sharp regenera PNG sin metadatos/contenido anexado. SQL privado, nombre generado, propiedad/ruta y limites de intentos/concurrencia. | Integracion real: falsos, truncados, grandes, otra cuenta, ruta cambiada, reintento/descarga. En HTTPS falta confirmar guardar, recargar y descargar. |
| Exposicion y configuracion insegura | Faltaban cabeceras/privacidad; moderacion podia llamar OpenAI aun desactivando el clasificador. | Nosniff, DENY y HSTS; /privacidad. ModerationService ahora respeta OPENAI_ENABLED. Entorno privado y control de criticas en CI. | Cabeceras, politica y token comprobados en publico. Moderacion corregida/probada localmente, pendiente publicar. Gitleaks cero hallazgos; npm audit cero criticas. Persisten avisos no criticos. |

## Matriz y fuentes de permisos

| Accion | Administrador (1) | Usuario/vendedor (2) | Supervisor (3) |
|---|---|---|---|
| Administrar cuentas/rutas | Si | No | No |
| Reportes/PDF | Todas o ruta seleccionada (cambio preparado) | Su ruta | Su ruta |
| Crear clientes/ventas | Su ruta | Su ruta | No |
| Comprobantes | Ventas de su ruta | Sus ventas de su ruta | No |
| Auditoria comercial | Si | No | No |
| Datos privados sin sesion | No | No | No |

Fuentes: src/auth/jwt.strategy.ts, src/auth/guards/admin.guard.ts,
src/auth/guards/operational-writer.guard.ts, src/route-access/route-access.service.ts,
src/sales/sales-receipts.service.ts y src/audit/audit.service.ts del backend.
El administrador tampoco recibe acceso comercial global sin ruta asignada.
El cambio nuevo de reportes permite todas las rutas solo en metricas/PDF;
las escrituras y los comprobantes conservan la ruta y propiedad requeridas.
Ver [metricas de administracion](metricas-administrador.md). Pendiente publicar.
Registro publico fija USUARIO. El autor confirmo SQL 021 en Azure con tres roles.
SQL 022 guarda eventos dentro de la transaccion comercial. No audita login ni
edicion de cuentas y no ofrece modificar/borrar eventos desde la aplicacion.

## Secretos y dependencias

[Gitleaks](evidencias/semana-8/secretos.json): version 8.30.1, binario verificado
por checksum, cero hallazgos en el historial disponible de ambos repositorios,
sin exclusiones personalizadas. Escaneo por patrones, no garantia absoluta.
Nuevo workflow de secretos revisa historial con salida redactada. No publicar
.env, claves, hashes ni contrasenas de evaluacion. LEARN-CAP-72EA885A es publico.

[npm audit del cierre](evidencias/semana-8/dependencias-cierre.json): frontend
0 criticas, 1 alta (tar), 10 moderadas; backend 0 criticas/altas, 20 moderadas.
No se afirma ausencia de vulnerabilidades. Umbral CI: cero criticas; no se fuerzan
actualizaciones mayores sin pruebas.

## IA, renderizado y autoria

OpenAiService clasifica a una intencion estructurada de un conjunto cerrado;
no decide permisos/rutas/conexiones ni ejecuta SQL producido por el modelo.
ModerationService corregido no crea cliente externo ni transmite mensajes cuando
OPENAI_ENABLED no es exactamente true. Activado, conserva el rechazo de contenido
marcado. Archivos no se envian a OpenAI. Esta correccion necesita publicar backend.
La entrada del chat tiene limite de 300 caracteres y requiere JWT. La respuesta
se escapa antes del resaltado y conserva la sanitizacion de Angular.

Datos ficticios. Codex asistio en implementacion, revision y pruebas; Allan
define el alcance, revisa y debe explicar los controles. Ver bitacora de semana 8.

## Evidencia y pendientes

[HTTP e historial](evidencias/semana-8/verificacion-publica.json),
[navegador publico](evidencias/semana-8/navegador-publico.json) y
[export real](db-export.json): HTTPS/cabeceras, propiedad, privacidad, rutas privadas,
El inventario tecnico tiene 29 tablas y 31 FK; el export del curso excluye acceso
e infraestructura y contiene 22 tablas comerciales, 29 FK, indices y conteos de
filas reales. Formato exacto del modulo 3 consultado y adaptado; correccion pendiente
de PR. Origen SQL local CI, no inspeccion Azure. Faltan cinco recorridos HTTPS
autenticados. Auditoria publica mostro ventas #620/#621 y comprobante #620, no todos
los recorridos. No se creo release automaticamente; consultar guia de entrega.
