# Seguridad de la replica academica

Revision: 3 de diciembre de 2026. Repositorios: Frontend-Chatbot y ChatbotBackendLocal.
Este informe distingue codigo preparado, pruebas locales y publicacion. No certifica
la entrega completa de semana 8 ni el despliegue de los cambios de esta rama.

## Cinco amenazas revisadas

| Amenaza | Encontrado | Control existente o cambio | Comprobacion y pendiente |
|---|---|---|---|
| Acceso a datos ajenos y elevacion de permisos | Administracion restringida a rol 1; metricas y ventas comprueban la ruta en SQL. Faltaba diferenciar un supervisor de consulta. | JwtStrategy consulta rol y estado vigentes. OperationalWriterGuard permite altas solo a roles 1 y 2; el rol 3 no registra ventas ni clientes. Angular oculta las acciones y redirige al reporte. | Guardas probadas; falta aplicar 021 en CHATBOT y comprobar el supervisor con una cuenta real en produccion. |
| Inyeccion SQL y entradas manipuladas | Clientes, ventas y metricas usan parametros; los importes y cantidades se validan en servidor. | SalesService y ClientsService usan parametros @0, @1 y procedimientos. El registro publico fija rol 2; no acepta elevar privilegios desde el formulario. | Conservar pruebas HTTP/SQL de cantidades, precios, campos ajenos y ruta. Esta revision no afirma haber auditado cada consulta heredada del chat. |
| Robo o reutilizacion de sesiones | El token vive en localStorage: un XSS podria leerlo. | Contrasenas bcrypt; JWT con caducidad, sesion SQL y huella de credenciales. Logout revoca la sesion en servidor. No usar HTML sin sanitizar para mensajes. | Pruebas de revocacion existentes. Pendiente revisar todo el renderizado del chat y repetir los recorridos en produccion. No se ha migrado a cookies HttpOnly. |
| Archivos maliciosos o acceso publico a documentos | El primer avance no tenia cargas. | Comprobantes PNG/JPG: limite de 2 MB, firma/MIME/extension, decodificacion y regeneracion con Sharp, nombre generado, almacenamiento privado SQL y autorizacion por venta/ruta. No admite SVG ni PDF. | Pruebas reales de rechazo, propiedad, reintentos y descarga; SQL 022 y despliegue publico pendientes. Ver comprobantes-auditoria.md. |
| Exposicion de datos, configuracion insegura y dependencias | Faltaban cabeceras explicitas y aviso de privacidad; npm audit encontro avisos criticos. | Cabeceras nosniff, DENY, HSTS en produccion y politica de referente. Politica publica /privacidad. Actualizaciones compatibles en los lockfiles y npm audit al nivel critical en CI. | Cero criticas observadas tras actualizar. Quedan avisos no criticos documentados; repetir audit y verificar las cabeceras HTTPS despues del merge. |

## Donde esta cada control

Backend:

- `src/auth/jwt.strategy.ts`: cuenta, rol y sesion vigentes.
- `src/auth/guards/admin.guard.ts`: administracion de cuentas y roles.
- `src/auth/guards/operational-writer.guard.ts`: escritura comercial para administrador/vendedor.
- `src/route-access/route-access.service.ts`: asignacion de rutas comprobada en servidor.
- `src/sales/sales.service.ts` y `src/clients/clients.service.ts`: validacion y SQL parametrizado.
- `src/security/security-headers.ts`: cabeceras de todas las respuestas, incluidos errores.
- `database/academic/021_CHATBOT_supervisor.sql`: rol SUPERVISOR, sin crear cuentas ni reasignar usuarios.

Frontend:

- `vercel.json`: cabeceras del documento y recursos estaticos.
- `src/app/core/commercial-writer.guard.ts`: navegacion por rol, sin sustituir a la API.
- `src/app/privacy/privacy.component.ts`: politica de privacidad publica.
- `public/verificacion.txt` y `src/index.html`: token publico LEARN-CAP-72EA885A.

## Secretos, IA y datos

Resultados de dependencias: [evidencia local](evidencias/semana-8/dependencias.json).
El aviso alto restante esta en tar del frontend; las dependencias no estan libres
de todos los avisos. El umbral de CI de este avance es cero criticas.

La configuracion real se obtiene del entorno. `.env` y archivos de claves estan
excluidos; `.env.example` solo debe contener ejemplos. No publicar credenciales de
las cuentas de evaluacion. El token LEARN-CAP es publico y no autoriza operaciones.
Falta completar un escaneo del historial antes de certificar ausencia de secretos.

La app es una replica con datos ficticios. Si se activa OpenAI, se deben revisar las
entradas y respuestas y documentar su uso. La IA no debe decidir permisos ni elegir
una conexion SQL. No se afirma que todas las consultas heredadas esten ya auditadas.

## Matriz de roles de este avance

| Accion | Administrador (1) | Usuario / vendedor (2) | Supervisor (3) |
|---|---|---|---|
| Administrar cuentas y asignar rutas | Si | No | No |
| Consultar reportes y descargar PDF | Ruta asignada | Ruta asignada | Ruta asignada |
| Crear clientes y registrar ventas | Ruta asignada | Ruta asignada | No |
| Leer datos sin sesion | No | No | No |

El registro publico siempre crea USUARIO. El supervisor se asigna desde la
administracion despues de instalar el SQL y publicar el backend. Cambiar el rol en
localStorage no concede permisos en la API. El chat sigue disponible para consultas;
guardar una conversacion no equivale a autorizar escrituras comerciales.

## Puertas pendientes de la entrega

- Publicar comprobantes y auditoria preparados en esta rama; aplicar 022 en DW_ISTMA.
- Exportacion `docs/db-export.json` con el formato exigido por el modulo 3.
  El inventario local supera veinte tablas, pero el conteo no reemplaza el export.
- Comprobar en GitHub los siete tests Playwright: cinco recorridos de interfaz
  y dos pruebas HTTP. Los dos recorridos nuevos cubren comprobantes y auditoria.
- Recorrido publico con cada rol, cabeceras HTTPS, token publico y politica accesible.
- Evidencia de commits reales, bitacora final y release `semana-8`, despues de validar.

No fabricar commits, fechas ni resultados para completar los minimos de la plataforma.

## Segundo avance: comprobantes y auditoria comercial

Ver [comprobantes-auditoria.md](comprobantes-auditoria.md) para permisos, limites,
operaciones realmente auditadas y fuentes de codigo. Auditoria solo para rol 1;
comprobantes para vendedor propietario o administrador de la ruta asignada.
Supervisor no accede a archivos ni altas. Los eventos se guardan dentro de la
transaccion de la operacion; no son una simulacion del navegador.

El alcance no incluye auditoria de login ni cambios de usuarios. Los filtros y
la paginacion se validan en servidor. SSR no solicita estos datos privados sin
el token del navegador. La prueba de produccion sigue pendiente hasta el despliegue.
