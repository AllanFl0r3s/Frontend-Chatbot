# Entrega de semana 8 · Istmania

Estado al 04/12/2026: implementacion y evidencia local preparadas; cierre publico
y release pendientes de las comprobaciones indicadas abajo.

Aplicacion: https://frontend-chatbot-alpha-six.vercel.app
API: https://chatbotbackendlocal-1.onrender.com
Repositorio principal: https://github.com/AllanFl0r3s/Frontend-Chatbot
Backend: https://github.com/AllanFl0r3s/ChatbotBackendLocal
Token publico: LEARN-CAP-72EA885A. No es una clave de acceso.

## Cinco recorridos que se declaran

Todos comienzan con login y terminan con logout. Las pruebas usan Angular, Nest,
JWT y SQL Server reales en bases CI separadas de Azure. Ocho casos Playwright:
cinco recorridos comerciales, dos integraciones HTTP y uno de navegacion por rol.

| Recorrido y texto visible | Pantalla y codigo frontend | Servidor y persistencia | Prueba |
|---|---|---|---|
| Cartera: «Consultar mi cartera», identificar una pulperia y su saldo | `/chat`, `src/app/chat/chat.component.ts` | Backend `src/operations/operations.service.ts`, `operations.repository.ts`; CarteraDocumentos y Clientes | `test/e2e/02-cartera.spec.ts` |
| Reporte: «Metricas de compras», filtrar mes, monto y cantidad de la ruta | `/metrics`, `src/app/metrics/metrics.component.ts` | Backend `src/metrics/metrics.service.ts`; ventas y asignacion vigente | `test/e2e/03-metrics.spec.ts` |
| Venta: «Registrar venta», elegir cliente/producto, guardar, comprobar el top y descargar PDF | `/sales/new`, `src/app/sales/sale-form.component.ts`; `/metrics` | Backend `src/sales/sales.service.ts`, `src/metrics/metrics-pdf.service.ts`; Ventas y VentaRegistro | `test/e2e/04-sales.spec.ts` |
| Comprobante: «Imagen del comprobante», guardar, recargar y descargar el mismo archivo privado | `/sales/receipts`, `src/app/sales/sales-receipts.component.ts` | Backend `src/sales/sales-receipts.service.ts`, `receipt-image.ts`; ComprobantesVenta | `test/e2e/05-receipts.spec.ts` |
| Auditoria: «Auditoria comercial», filtrar una venta y su comprobante; supervisor rechazado | `/audit`, `src/app/audit/audit.component.ts` | Backend `src/audit/audit.service.ts`; AuditoriaComercial, triggers de SQL 022 | `test/e2e/06-audit.spec.ts` |

Los textos se muestran con sus tildes en la app. Esta tabla permite localizar el
codigo; no reemplaza observar cada recorrido en produccion. Crear cliente y
administrar usuarios tambien existen, pero no se suman como recorridos probados
de pantalla en estos cinco casos.

## Datos y roles

- [Export real de metadatos](db-export.json): 29 tablas, 22 comerciales,
  cinco de acceso/chat y dos de infraestructura; 31 FK fisicas.
- [Modelo y diccionario](modelo-datos.md): diagrama actual, columnas, claves,
  restricciones y acciones reales al borrar. El diseno antiguo queda identificado.
- Origen: SQL Server local, bases CI reconstruidas con migraciones reales del
  backend. El export no contiene filas y no se presenta como inspeccion de Azure.
- Generador de solo lectura: `scripts/export-db-schema.ps1 -BackendDirectory
  <carpeta-del-backend>`, en PowerShell con autenticacion integrada contra el
  fixture local de puerto 14330. Se detiene si falta la marca de CI. No crea tablas.
- El fragmento del curso recibido exige tablas y relaciones, pero remite a un
  «formato de arriba» no incluido. El JSON se valida internamente; la compatibilidad
  exacta con el importador del curso aun requiere comparar ese ejemplo.
- Administrador (1): cuentas y auditoria; operaciones comerciales de su ruta.
  Vendedor/USUARIO (2): clientes, ventas, comprobantes y reportes de su ruta.
  Supervisor (3): consultas y PDF de su ruta, sin altas, archivos ni administracion.
- Los permisos se comprueban en JWT/guardas, servicios y SQL. Ocultar enlaces no
  concede seguridad por si solo. Ver [matriz y amenazas](seguridad.md).

Las migraciones versionadas y las semillas estan en `database/academic` y
`database/azure` del backend; la migracion inicial y su semilla tambien se
conservan en `database/migrations` y `database/seeds` del frontend. No ejecutar
scripts de creacion inicial sobre bases que ya existen. El autor confirmo 021
en Azure; la venta #620 visible en auditoria acredita eventos comerciales publicados.

## Evidencia comprobada el 04/12

- Pruebas locales del cierre: 301 Jest backend, 51 unitarias frontend, 53 Chromium,
  ocho Playwright y cuatro integraciones HTTP/JWT/SQL aprobadas. Builds aprobados.
  Dos tests de seguridad y dos de export/bloqueo del release tambien aprobaron.
- [Resumen de ejecuciones](evidencias/semana-8/pruebas-cierre.json).
- [HTTP publico e historial Git](evidencias/semana-8/verificacion-publica.json):
  login HTTPS 200 en 394 ms y health en 500 ms en esta medicion; nosniff, DENY y
  HSTS. API de usuarios, auditoria e historial de ventas devuelve 401 sin sesion.
  Son mediciones puntuales, no una garantia de latencia permanente.
- [Navegador publico sin sesion](evidencias/semana-8/navegador-publico.json):
  politica visible; auditoria, usuarios, metricas y comprobantes vuelven al login.
  La politica se renderiza con Angular; el HTML inicial solo no acredita su texto.
- Token correcto en README, meta y `/verificacion.txt`; titulo, idioma es y viewport.
- Frontend main: 78 commits en 15 dias distintos; 30 commits de codigo sin merge
  en diez dias, 3415 lineas agregadas fuera de docs, Markdown y lockfiles.
  Backend main: 38 commits en 13 dias. Se declara el frontend como repo principal;
  los dos historiales no se suman para fingir un minimo por repositorio.
- [Gitleaks](evidencias/semana-8/secretos.json): cero hallazgos en el historial
  disponible de ambos repositorios. Es un escaneo por patrones, no una garantia absoluta.
- [Dependencias](evidencias/semana-8/dependencias-cierre.json): cero criticas;
  frontend conserva una alta y diez moderadas, backend veinte moderadas.

## Comprobacion final en la pagina publicada

Usar solo cuentas y datos ficticios. Conservar fecha, resultado y captura sin
contrasenas ni tokens. La evidencia autenticada nueva todavia no se ha completado.

1. Vendedor: completar los tres primeros recorridos de la tabla. Elegir diciembre
   de 2026 para los datos que el autor ya cargo; conservar codigo de cliente y venta.
2. Comprobante: seleccionar PNG/JPG, guardar, recargar y descargar. Verificar que
   la imagen descargada es la misma y que otra cuenta no obtiene el archivo.
3. Administrador: buscar esa venta y su comprobante en Auditoria comercial;
   comprobar tambien que puede entrar a Usuarios.
4. Supervisor con ruta: consultar ambos reportes y PDF. No debe poder crear cliente,
   registrar venta, consultar comprobantes ni administrar usuarios/auditoria.
5. Cerrar sesion y comprobar que las pantallas privadas vuelven al login.

La captura previa de una venta en auditoria y el selector de imagen no prueban
por si solas el guardado y la recuperacion del comprobante.

## Publicar este cierre

1. Backend, rama `semana-8/control-ia`: revisar y hacer commit del control que
   impide enviar moderacion a OpenAI con OPENAI_ENABLED desactivado. Publicar PR,
   esperar pruebas verdes, merge y estado Live en Render. No requiere SQL nuevo.
2. Copiar el SHA completo de ese commit publicado a `scripts/ci/backend-ref` del
   frontend. Es una referencia fija: no inventar el valor ni reemplazarlo por main.
3. Frontend, rama `semana-8/cierre-entrega`: commit, Publish branch, PR contra main.
   Esperar los checks de frontend, SQL y secretos; merge y Ready en Vercel.
4. Completar los recorridos publicos anteriores y comparar el formato JSON con el
   ejemplo del modulo 3. Corregir el export si el importador exige otra estructura.
5. GitHub → Actions → **Publicar semana-8** → Run workflow en main. Marcar las
   dos casillas solo despues de comprobarlas. El workflow verifica el commit exacto,
   CI, secretos, PR mezclado, main protegida, tablas, historial y HTTPS antes de
   crear el release/tag `semana-8`. No se ha ejecutado automaticamente.

Commits sugeridos:

- Backend: `fix: respetar la configuración de OpenAI en la moderación`.
- Frontend: `feat: preparar la entrega de seguridad y validar el esquema de datos`.

## Autoria y alcance

Allan definio las funciones y los permisos y opera la replica academica. Codex
asistio con implementacion, pruebas y documentacion; el autor revisa y debe poder
explicar las decisiones. La app no mueve inventario ni crea cartera al guardar
ventas; no se presenta como un ERP completo ni se usan datos comerciales reales.
