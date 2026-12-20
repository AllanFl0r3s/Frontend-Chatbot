LEARN-CAP-72EA885A
# Istmania - Asistente comercial

Demostración académica de un asistente comercial para vendedores, supervisores y administradores. Reúne doce opciones de consulta y permite registrar clientes y ventas, controlar existencias de bodega central, adjuntar comprobantes y consultar métricas desde PC o celular.

**[Abrir la aplicación](https://frontend-chatbot-alpha-six.vercel.app/login)** · **[Manual ilustrado](docs/manual.md)** · **[Recorrido guiado](docs/guion-demostracion.md)** · **[Presentación del producto](docs/presentacion.md)** · **[Estado de entrega](docs/entrega-semana-10.md)**

La aplicación utiliza una réplica con datos ficticios, sin validez comercial o fiscal. La integración con los sistemas y reglas reales de Istmania requiere validación empresarial y una prueba piloto.

## Funciones del chatbot

Para iniciar una consulta, escribí `menu` y seguí los pasos de la opción elegida. Los resultados y documentos dependen de la ruta, período y permisos de la cuenta.

| Opción | Función |
| --- | --- |
| 1 | Consultar stock y existencias por bodega. |
| 2 | Consultar productos y cantidades de un pedido. |
| 3 | Consultar ventas por los filtros disponibles. |
| 4 | Consultar proyecciones registradas en la fuente de datos. |
| 5 | Consultar clientes y documentos de notas de crédito. |
| 6 | Consultar promociones vigentes y sus condiciones. |
| 7 | Consultar cartera, saldos, vencimientos, atraso y totales de ruta. |
| 8 | Consultar agenda, visitas confirmadas, pendientes, motivos y cumplimiento. |
| 9 | Consultar promociones sugeridas según cliente, historial y disponibilidad. |
| 10 | Consultar historial de compras, productos y clientes sin compras. |
| 11 | Consultar cotizaciones, descuentos, ahorro y totales proyectados o aprobados. |
| 12 | Consultar cobros, recibos, aplicaciones a facturas y totales por vendedor. |

Cotizaciones, cobros y agenda de visitas se consultan sobre registros preparados. Esta edición no incorpora formularios para crearlos o aprobarlos. La proyección consultada procede de SQL; no se presenta como un modelo predictivo de IA entrenado. El lector de códigos de barras y OCR están fuera del alcance acordado.

## Operaciones y reportes

- **Clientes:** alta de pulperías en la ruta autorizada, con ubicación opcional y enlace a Google Maps.
- **Ventas e inventario:** cantidades y precio validados; descuento de bodega central, aviso de inventario bajo y rechazo si se supera el stock disponible.
- **Comprobantes:** descarga del recibo de venta en PNG, carga de imagen PNG o JPG y descarga privada del archivo guardado.
- **Métricas:** pulperías que más compran y productos más vendidos, filtros por período y exportación PDF.
- **Panel del administrador:** monto vendido, unidades, embudo de clientes y exportación CSV.
- **Auditoría:** eventos de creación de cliente, registro de venta y carga de comprobante.
- **Avisos:** notificaciones Web Push de ventas, con permiso del dispositivo y suscripción activa.
- **PWA:** instalación en navegadores compatibles, diseño adaptable y estructura/ayuda disponible sin conexión después de cargarse. Las consultas actualizadas y operaciones de escritura requieren internet.

Una venta nueva actualiza historial, métricas y existencias; no genera automáticamente deuda en cartera. El recibo descargado de una venta y el recibo de cobro de la opción 12 son documentos distintos.

## Roles y permisos

| Rol | Acceso principal |
| --- | --- |
| Vendedor | Consultas y métricas de su ruta; alta de clientes, registro de ventas propias y comprobantes. |
| Supervisor | Consulta y seguimiento de su ruta, sin registro de ventas/clientes ni administración de usuarios. |
| Administrador | Consultas globales o por ruta, panel, CSV, usuarios y auditoría. Las operaciones comerciales respetan sus permisos y ruta aplicable. |

Los permisos se verifican en el servidor. Cambiar una URL o indicar otra ruta no concede acceso. Las credenciales de demostración se entregan por un canal privado; el repositorio y el manual no publican contraseñas de usuarios.

## Vistas de la demostración

Capturas del entorno local con datos ficticios. Ilustran la interfaz y no sustituyen evidencia de una prueba en producción.

### Registrar una venta

![Venta confirmada, existencias restantes y acciones para descargar o adjuntar el recibo](docs/assets/manual-demo/04-venta-guardada.png)

### Cotizaciones y control comercial

![Cotización aprobada con los totales proyectado y aprobado separados](docs/assets/manual-demo/opcion-11-aprobada.png)

### Métricas de compras

![Reporte de pulperías con filtros y descarga PDF](docs/assets/manual-demo/08-metricas-pulperias.png)

## Acceso y recorrido

Aplicación: [Istmania](https://frontend-chatbot-alpha-six.vercel.app/login). Estado del servidor: [endpoint de salud](https://chatbotbackendlocal-1.onrender.com/health). Backend: [ChatbotBackendLocal](https://github.com/AllanFl0r3s/ChatbotBackendLocal).

| Paso | Pantalla | Operación |
| --- | --- | --- |
| 1 | [/login](https://frontend-chatbot-alpha-six.vercel.app/login) | Ingresar con una cuenta de demostración del rol correspondiente. |
| 2 | [/chat](https://frontend-chatbot-alpha-six.vercel.app/chat) | Consultar stock y cartera o cotizaciones; abrir los detalles. |
| 3 | [/sales/new](https://frontend-chatbot-alpha-six.vercel.app/sales/new) | Registrar una venta y adjuntar el recibo desde Mis ventas. |
| 4 | [/metrics](https://frontend-chatbot-alpha-six.vercel.app/metrics) | Consultar resultados y descargar PDF. El administrador dispone además de panel y auditoría. |

El [manual ilustrado por rol](docs/manual.md) explica cada procedimiento. El [guion de demostración](docs/guion-demostracion.md) ofrece un recorrido de 8 a 10 minutos para el expositor; es independiente del manual del usuario.

## Tecnología y datos

Frontend Angular y TypeScript; API NestJS; bases SQL Server. Frontend en Vercel y backend en Render, con bases académicas en Azure SQL. Las pruebas utilizan bases CI independientes.

El [export del curso](docs/db-export.json) contiene **35 tablas de negocio y 54 relaciones**, consultadas en la base académica `DW_ISTMA` de Azure SQL el 19/12/2026 a las 20:13 de Honduras. Incluye nombres, columnas, índices, relaciones y cantidades aproximadas, sin filas individuales. Se conservan el [CSV original y la verificación de procedencia](docs/evidencias/semana-10/export-azure-2026-12-19.json), junto con una [consulta de solo lectura para repetir la extracción](scripts/export-azure-schema-readonly.sql). El [inventario técnico](docs/db-inventory.json), con 42 tablas y 56 relaciones de las dos bases CI, conserva su procedencia histórica y no representa una inspección nueva de CHATBOT en Azure.

- [Arquitectura](docs/arquitectura.md) y [modelo de datos](docs/modelo-datos.md).
- [Decisiones de arquitectura](docs/decisiones/001-separar-entorno-academico.md).
- [Seguridad](docs/seguridad.md) y [permisos](docs/permisos.md), con el historial de cambios documentado.
- [Operación, monitoreo y restauración](docs/operacion.md).
- [Avisos del celular](docs/avisos-celular.md) y [alcance de las doce opciones](docs/consultas-doce-opciones.md).

## Desarrollo y validación

Requisito: Node.js 22 y la configuración de la [guía de despliegue](docs/despliegue-cloud.md). Para el frontend:

```powershell
npm ci
npm run test:unit:ci
npm run test:e2e:types
$env:PUBLIC_API_URL = 'https://chatbotbackendlocal-1.onrender.com'
npm run build:cloud
```

La integración y los recorridos completos requieren el backend fijado en `scripts/ci/backend-ref`, SQL Server local de pruebas y la configuración de `scripts/ci/environment.cjs`. El [pipeline de GitHub Actions](.github/workflows/ci.yml) prepara ese entorno, aplica las migraciones y ejecuta las comprobaciones. No utilizar las bases de producción para ejecutar las pruebas.

La [estrategia de pruebas](docs/pruebas.md) y las bitácoras distinguen validaciones locales, recepción física de avisos y comprobaciones públicas. La instalación y recepción de Web Push se comprobaron en Android; no se acredita una prueba física de iPhone.

## Documentación de la entrega

- [Manual de usuario ilustrado](docs/manual.md).
- [Guion y cuatro pasos del recorrido](docs/guion-demostracion.md).
- [Bitácora y estado de semana 10](docs/bitacora/semana-10.md).
- [Bitácora de semana 9](docs/bitacora/semana-9.md).
- [Bitácora de semana 8](docs/bitacora/semana-8.md).
- [README histórico anterior](docs/historial/readme-anterior-2026-12-17.md).

La [presentación del producto](docs/presentacion.md) está publicada y es independiente del guion del expositor. El [estado de entrega](docs/entrega-semana-10.md) registra la comprobación de los tres roles y la extracción del export desde Azure. Las [notas de semana-10](docs/releases/semana-10.md) describen la versión académica y esta actualización posterior de metadatos. La evaluación y auditoría de la plataforma universitaria siguen pendientes.
