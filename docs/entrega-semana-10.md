# Entrega de la semana 10

Versión académica de Istmania con datos ficticios. Este documento distingue la versión publicada de los requisitos que todavía dependen de una revisión externa.

## Material publicado

- [Aplicación HTTPS](https://frontend-chatbot-alpha-six.vercel.app/login).
- [README final](../README.md).
- [Manual ilustrado por rol](manual.md).
- [Presentación del producto](presentacion.md), con once diapositivas.
- [Guion de ocho a diez minutos](guion-demostracion.md).
- [Bitácora de la semana 10](bitacora/semana-10.md).
- [Notas de la versión semana-10](releases/semana-10.md).

## Recorrido de cuatro pasos

| Paso | URL | Resultado que debe mostrarse |
| --- | --- | --- |
| 1 | [/login](https://frontend-chatbot-alpha-six.vercel.app/login) | Acceso con la cuenta del rol correspondiente. |
| 2 | [/chat](https://frontend-chatbot-alpha-six.vercel.app/chat) | Consulta comercial limitada a los permisos y ruta de la cuenta. |
| 3 | [/sales/new](https://frontend-chatbot-alpha-six.vercel.app/sales/new) | Registro de una venta con stock suficiente y descarga del comprobante. La carga se realiza desde Mis ventas. |
| 4 | [/metrics](https://frontend-chatbot-alpha-six.vercel.app/metrics) | Reporte del período y ruta permitidos, con descarga PDF. |

El supervisor participa en las consultas y métricas. El administrador dispone además de usuarios, panel y auditoría. Las contraseñas de las cuentas de demostración se entregan al docente por un canal privado.

Las tres cuentas se comprobaron con inicio manual del responsable el 19/12/2026: administrador con usuarios y métricas globales, vendedor con métricas S01 y supervisor con métricas S05. El vendedor no pudo abrir /users y el supervisor no pudo abrir /sales/new. No se cambiaron permisos ni rutas para estas comprobaciones.

## Procedencia de la base exportada

[db-export.json](db-export.json) contiene metadatos de SQL Server CI, con datos ficticios y sin filas individuales. Su campo `source.environment` identifica `isolated-local-fixture`. No se declara como una nueva exportación de Azure.

El 19/12/2026 se observó en Microsoft el mensaje de inicio de sesión correcto con acceso al recurso rechazado. El responsable informó que probó en otra computadora y solicitó ayuda a soporte de Unitec sin recibir respuesta. La causa exacta y la autorización requerida siguen sin determinarse. No se modificaron permisos ni recursos de Azure. El bloqueo del portal no equivale a una caída de las bases: la aplicación devolvió usuarios y métricas autenticadas durante esta revisión.

## Revisión de actividad y funcionamiento

Al iniciar el cierre del 19/12/2026, `main` tenía 136 commits en 24 fechas distintas y 39 commits en los últimos diez días. Supera los mínimos de actividad indicados en la consigna. Las fechas corresponden al historial existente y no se alteraron.

Los PR [53](https://github.com/AllanFl0r3s/Frontend-Chatbot/pull/53) y [54](https://github.com/AllanFl0r3s/Frontend-Chatbot/pull/54) aprobaron sus comprobaciones y se integraron en `main`. El pipeline de `main` para el commit `77b7126` también terminó correctamente. Los recorridos CI no sustituyen la auditoría de la plataforma universitaria.

En la revisión pública de esta noche, el frontend respondió correctamente y `/health` devolvió `{"status":"ok"}`. Hubo sondeos iniciales sin respuesta dentro de treinta segundos y fallos anteriores del monitor externo. La [ejecución 50567699882](https://github.com/AllanFl0r3s/Frontend-Chatbot/actions/runs/50567699882), iniciada a las 01:57:55 UTC del 20/12 (19:57:55 del 19/12 en Honduras), terminó correctamente y el monitor cerró automáticamente la alerta #50. No se atribuye una causa a los fallos previos ni se promete disponibilidad continua a partir de un sondeo correcto.

## Pendientes externos

- Recuperar el acceso al recurso de Azure y regenerar el export desde la base académica desplegada, si así lo exige el docente.
- Conservar y entregar de forma privada la evidencia del error de Azure y de la solicitud a soporte.
- Completar en la plataforma del curso la auditoría Fase 0 y las respuestas sobre el producto.
- Presentar al docente los pendientes documentados para que determine su aceptación. La etiqueta de versión no acredita por sí sola el cumplimiento total ni una calificación.
