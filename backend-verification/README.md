# Control de acceso del backend

route-access.service.ts es una copia exacta y verificable del servicio ejecutado
en el repositorio ChatbotBackendLocal, no una segunda implementacion en Angular.
El export identifica el repositorio, archivo original y commit. La aplicacion
publicada usa ese servicio en NestJS para comprobar cuentas activas y rutas.

El generador copia el archivo del backend y CI comprueba que coincide byte a byte
con el checkout fijado por scripts/ci/backend-ref. Se incluye aqui porque el curso
comprueba verificacion_path dentro del repositorio principal de la entrega.
No se importa al bundle del navegador ni sustituye las comprobaciones del servidor.
