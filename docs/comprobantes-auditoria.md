# Comprobantes de ventas y auditoria comercial

Avance local del 3 de diciembre de 2026, rama `semana-8/comprobantes-auditoria`
en ambos repositorios. Requiere publicar y validar en HTTPS antes de certificar
la entrega de semana 8. Solo usa datos ficticios de la replica academica.

## Uso desde la app

El vendedor abre **Mis ventas** desde el chat, elige un mes y consulta hasta 50
ventas registradas desde la plataforma. Selecciona **Adjuntar imagen**, elige un
PNG o JPG y pulsa **Guardar comprobante**. Puede recuperarlo despues de recargar
y descargarlo como PNG. Desde la confirmacion de una venta nueva tambien hay
un enlace **Adjuntar comprobante**, que conserva el mes correspondiente.

Se permite un comprobante por venta. Reintentar la misma imagen devuelve el
comprobante existente; una imagen distinta recibe 409 y no reemplaza el anterior.
Las ventas de las semillas anteriores, insertadas directamente en Ventas sin
VentaRegistro, no aparecen en este apartado. No se les inventa un creador.

El administrador abre **Auditoria** desde el chat o desde administracion de
usuarios. Filtra por mes, ruta y accion; consulta la cuenta responsable por su ID,
la fecha/hora en Honduras y el identificador del registro. Hay paginacion de 50
eventos. No hay botones ni endpoints para editar o borrar la auditoria.

## Permisos y almacenamiento

| Operacion | Administrador | Vendedor | Supervisor |
|---|---|---|---|
| Listar ventas web y acceder a comprobantes | Ruta asignada y cliente vigente | Ventas propias de su ruta y cliente vigente | No |
| Adjuntar comprobante | Venta de su ruta asignada | Venta propia de su ruta asignada | No |
| Consultar auditoria de todas las rutas | Si | No | No |

Cada solicitud valida el JWT, el rol vigente y la ruta consultada en servidor.
Los procedimientos SQL vuelven a comprobar propiedad y asignacion actual. Cambiar
la ruta o quitarla revoca el acceso con el mismo JWT. El navegador no decide
usuario, ruta, ubicacion de guardado ni nombre final del archivo.

Los archivos se guardan como varbinary en academico.ComprobantesVenta, dentro de
DW_ISTMA. No hay carpeta publica, URL con token ni servicio externo de imagenes.
La descarga requiere Authorization, usa attachment, image/png, nosniff y no-store.
Las imagenes no se mandan a OpenAI ni se agregan a las conversaciones del chatbot.

## Validacion de archivos

- Multipart con un archivo, sin campos adicionales; hasta 2 MB.
- PNG/JPEG: extension, MIME y firma deben coincidir; SVG, HTML y PDF no se admiten.
- Sharp decodifica el archivo. Se limita a 4096 x 4096 pixeles, una imagen y cinco
  segundos de procesamiento. No basta con cambiar la extension.
- Se aplica orientacion y se genera un PNG nuevo de hasta 2400 x 2400 sin ampliar
  la imagen; no se conservan los metadatos originales ni contenido anexado.
- La imagen resultante tambien debe caber en 2 MB. El nombre es generado por el
  servidor; el nombre proporcionado por el usuario no se almacena.
- Dos imagenes en proceso simultaneo por instancia y 20 intentos por minuto por
  cuenta. El limite es en memoria; al escalar a varias instancias necesita un
  almacen compartido. No se presenta como un limite distribuido ni un antivirus.

Referencias utilizadas: [Nest: carga de archivos](https://docs.nestjs.com/techniques/file-upload),
[Sharp: limites del constructor](https://sharp.pixelplumbing.com/api-constructor/)
y [OWASP: validacion de archivos](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).

## Auditoria que realmente se registra

La migracion 022 crea triggers de INSERT para ClienteAlta, VentaRegistro y
ComprobantesVenta. Se registra CLIENTE_CREADO, VENTA_REGISTRADA y
COMPROBANTE_ADJUNTADO, con cuenta, ruta, registro y fecha UTC del servidor SQL.
No se guardan contrasenas, JWT, bytes de imagen ni nombres originales en el evento.

El evento participa en la misma transaccion que su operacion. Si falla la
insercion de auditoria, la venta o comprobante tampoco se conserva. Reintentar una
solicitud idempotente no crea otro evento. Los usuarios SQL de aplicacion reciben
los procedimientos y la vista; se deniega INSERT/UPDATE/DELETE directo sobre la
tabla de auditoria. El administrador de la app solo tiene un endpoint GET.

El alcance es comercial: no audita login, intentos rechazados, cambios de usuarios
ni modificaciones ejecutadas directamente por un administrador SQL. No se crean
eventos retroactivos para operaciones anteriores a la migracion. Un administrador
SQL conserva sus privilegios; esta implementacion no promete un registro inmune a DBA.

## Archivos de codigo

Backend: `src/sales/sales-receipts.controller.ts`, `sales-receipts.service.ts`,
`receipt-image.ts`, `receipt-rate.guard.ts`; `src/audit/audit.controller.ts`,
`audit.service.ts`; SQL `database/academic/022_comprobantes_auditoria.sql`.

Frontend: `src/app/sales/sales-receipts.component.ts/.html`,
`sales-receipts.service.ts`; `src/app/audit/audit.component.ts/.html`,
`audit.service.ts`. Rutas `/sales/receipts` y `/audit`.

## Publicacion

1. Ejecutar completo **022_comprobantes_auditoria.sql en DW_ISTMA de Azure** con
   administrador SQL; requiere 017 y 019. La 021 del Supervisor va en CHATBOT y
   es independiente. No ejecutar 022 en CHATBOT.
2. Hacer commit/push del backend, abrir PR y publicar en Render.
3. Poner el SHA publicado del backend en `scripts/ci/backend-ref` del frontend.
   El archivo sigue apuntando al avance de seguridad anterior hasta ese commit.
4. Commit/push y PR del frontend; comprobar CI y publicar en Vercel.
5. Probar vendedor, administrador y supervisor en HTTPS: adjuntar, recargar,
   descargar y consultar auditoria. Los resultados locales no sustituyen esta prueba.

Para comprobar el almacenamiento con SQL, usar
`database/academic/verificar_comprobantes.sql` en DW_ISTMA: muestra IDs, tamanos y
eventos, sin volcar las imagenes. No se hicieron commits, push, merge ni cargas
de esta migracion en Azure automaticamente.

## Pruebas

`test/receipts-http.integration.cjs` del backend usa JWT, HTTP y SQL reales en
fixtures locales con marca Week7CIOwner. Comprueba archivos falsos, tamano, campos
no permitidos, otra cuenta, cambio de ruta, reintentos concurrentes, descarga,
auditoria, paginacion, permisos SQL limitados y rollback ante fallo de auditoria.

Playwright incluye `05-receipts.spec.ts` y `06-audit.spec.ts`: dos recorridos nuevos
de pantalla con SQL real. Sumados a cartera, metricas y registro de venta son cinco
recorridos de interfaz; las dos pruebas HTTP existentes se cuentan por separado.
La fixture utiliza cuatro cuentas sinteticas de tres roles. Sus credenciales no
sirven en produccion y no se usan datos de la empresa.
