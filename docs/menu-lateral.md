# Navegacion lateral por perfil

Cambio de frontend del 4 de diciembre de 2026, en `mejora/menu-lateral`.
La cabecera de las pantallas privadas muestra el boton Menu, la marca y el
apartado actual. Las opciones se despliegan en un panel azul a la izquierda.

## Uso y permisos

| Perfil | Opciones del menu |
|---|---|
| Administrador | Volver al chat, Registrar venta, Mis ventas, Crear cliente, Metricas, Usuarios y Auditoria. |
| Vendedor | Volver al chat, Registrar venta, Mis ventas, Crear cliente y Metricas. |
| Supervisor | Volver al chat y Metricas. |

Los tres perfiles tienen Cerrar sesion en el pie del panel. Se muestra el nombre
de la cuenta, sus iniciales y el rol. No se agrega de nuevo un enlace de Visitas.
Las guardas de ruta y comprobaciones del backend permanecen como autoridad sobre
los permisos: cambiar el menu o localStorage no concede acceso a la API.

El panel se cierra al elegir un destino, pulsar Cerrar menu, Escape o el fondo
exterior. Devuelve el foco al disparador al cerrar. Tab y Shift+Tab permanecen
entre las opciones; el fondo queda inactivo y no se desplaza mientras esta abierto.
Al navegar se restaura el desplazamiento anterior y se indica la pagina activa,
tambien cuando hay filtros en la URL o se esta editando un usuario.

El cierre de sesion espera la confirmacion de SQL a traves del servicio existente.
Un fallo conserva la sesion, mantiene abierto el panel y muestra el error para
reintentar. La informacion institucional sigue disponible pulsando la marca del chat.

## Componentes

- `src/app/shared/navigation-items.ts`: destinos e iconos segun rol.
- `src/app/shared/navigation.component.ts/.html/.scss`: panel, foco, cierre y sesion.
- `src/app/shared/platform-header.component.ts/.html/.scss`: cabecera compartida.
- Chat y administracion utilizan ahora esta cabecera; las pantallas de metricas,
  clientes, ventas, comprobantes, auditoria y la ruta de visitas tambien la reciben.
- Se retiraron las cabeceras duplicadas y los estilos de navegacion anteriores.

## Comprobaciones

Las pruebas unitarias revisan destinos por rol, cambio de cuenta, desplazamiento
y espera de confirmacion al cerrar sesion. Los recorridos Playwright existentes
abren el panel y navegan mediante sus enlaces. `07-navigation.spec.ts` comprueba
los tres perfiles, foco, Escape, fondo exterior, destino activo y ancho de 320 px.
La prueba de ventas comprueba Metricas activa con mes y vista en la URL.

Este cambio no requiere migraciones ni una version nueva del backend. Se publica
por PR del frontend una vez que aprueben las comprobaciones. No se hicieron commits,
push ni merge automaticamente.

Resultados locales: build cloud aprobado; 50 pruebas Node/Angular, 52 de Chromium
y ocho casos Playwright aprobados. Se revisaron las capturas de los tres perfiles,
incluido ancho de 320 px. Se espera el final de la animacion para comprobar que
el panel este completamente dentro de la pantalla. Persisten advertencias de
tamano de estilos; el CSS del chat se redujo de 7.85 a 6.12 KB al retirar la
cabecera anterior. Las pruebas se hicieron con SQL aislado y cuentas ficticias.
La publicacion y comprobacion remota de esta rama quedan pendientes.
