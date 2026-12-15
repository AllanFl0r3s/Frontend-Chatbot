# Consultas comerciales completas

14/12/2026. Angular, NestJS y la réplica ficticia. Lector de códigos y OCR quedan fuera del alcance acordado.

El chat recibe las doce opciones del backend. Los atajos de cartera, visitas, cotizaciones y cobros vuelven primero al menú para no interpretar su número dentro del flujo anterior. Cartera consulta `7 → 7`. Se conserva el borrador y se bloquean consultas simultáneas. Los botones se adaptan a PC y móvil.

| Menú | Función |
| --- | --- |
| 1–6 | Stock, pedidos, ventas, proyecciones SQL, notas de crédito y promociones existentes. |
| 7 | Ocho consultas de cartera: cliente, documentos, vencimiento, atraso, ranking y total. |
| 8 | Ocho consultas de agenda, visitas confirmadas, pendientes, última visita, sin venta, motivos y cumplimiento. |
| 9 | Promociones sugeridas existentes por historial, stock, vigencia y condiciones. |
| 10 | Historial existente: última compra, productos, frecuencia e inactividad. |
| 11 | Once consultas de cotizaciones, descuentos ficticios, aprobación, ahorro y pedido. |
| 12 | Cinco consultas de cobros, recibos, aplicaciones a facturas y totales por vendedor. |

Esta entrega completa las **consultas** de la lista, con registros de demostración. No añade formularios de creación/aprobación de cotizaciones, registro de cobros o programación de visitas. Un recibo de cobro es distinto al recibo de una venta; se conservan las pantallas actuales de ventas y comprobantes.

028 y 029 de `database/migrations/` son copias de las migraciones del backend. 029 añade ejemplos del **14/12/2026** con prefijos F12, CT12 y RC12 sin reescribir cartera anterior, ventas, existencias ni cuentas. Los descuentos 5%/10% son reglas académicas sin validez comercial, no acumulables con promociones; solicitado y aprobado se muestran separados.

Primero aplicar ambas migraciones en DW_ISTMA académica y publicar el backend. Después actualizar `scripts/ci/backend-ref` a su SHA real, regenerar `docs/db-export.json` y `docs/db-inventory.json` mediante `scripts/export-db-schema.ps1` y publicar el frontend. El pin anterior no contiene estos archivos. Las bases CI locales ya permiten probarlos sin tocar Azure.

El backend explica menús, reglas, fuentes y ejemplos en `docs/consultas-doce-opciones.md` de ChatbotBackendLocal. Vendedor/supervisor leen solo su ruta y administrador todas o una seleccionada. Cada mensaje vuelve a comprobar permisos y cliente. La fecha de consulta no se presenta como sincronización. El texto del chat se sigue escapando al mostrarlo.

Las pruebas locales nuevas están en `src/commercial/commercial.spec.ts`, `test/commercial-sql.integration.cjs` y `test/commercial-http.integration.cjs` del backend; y aquí en `src/app/chat/chat-wallet.spec.ts` y `test/e2e/12-commercial.spec.ts`. CI las incluye. Falta repetir los menús después del despliegue público.

Resultado local 14/12/2026: builds correctos; 391 unitarias de backend; 63 unitarias Angular en Node y 65 en navegador; integración de las 32 consultas SQL y HTTP/JWT aprobada; 13 recorridos Playwright aprobados; build público y PWA offline aprobados. Se probó repetir bootstrap sin duplicar la semilla. Todavía no se ejecutaron estas migraciones en Azure ni se actualizó el SHA publicado del backend.

Actualización posterior a los commits del propietario: backend confirmado y subido en `e40830863d3b1526d0191ab411ab257d876cb94a`; pin del frontend actualizado a ese SHA y export regenerado desde SQL CI, sin cambios de backend pendientes. Son 35 tablas de negocio y 54 relaciones; inventario técnico de 42 tablas/56 relaciones. Las comprobaciones de procedencia y formato pasaron. Los cambios del pin/export necesitan un commit adicional en frontend antes de completar su PR. La aplicación en Azure y la publicación de ambos repositorios siguen pendientes de comprobar.
