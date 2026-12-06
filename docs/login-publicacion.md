# Login público y enlaces privados

Corrección del 05/12/2026. La publicación anterior devolvía el contenedor vacío
de Angular con HTTP 200 tanto para `/login` como para los enlaces privados.
Eso no incluía datos comerciales, pero un cliente sin JavaScript no encontraba
el formulario ni observaba una redirección al acceso.

La compilación cloud ahora prerenderiza únicamente el login público. Vercel
sirve ese formulario en `/` y `/login`. Las entradas directas a chat, usuarios,
clientes, ventas, métricas, visitas y auditoría redirigen temporalmente (307)
a `/login`, con un destino interno en `returnTo`. No se prerenderizan pantallas
privadas ni se consulta la API durante la generación del formulario.

Después del login, o si ya existe una sesión en el navegador, Angular retoma
solo un destino de la lista permitida, conservando los filtros de la URL.
Los guards siguen controlando la navegación y la API continúa comprobando JWT,
cuenta, rol y ruta. Esta redirección no valida el JWT en Vercel ni reemplaza
esa autorización. No se envían tokens en la URL ni se agregan cookies de sesión.

Validación local: build cloud y prueba del HTML generado sin JavaScript;
redirecciones con servidor local que interpreta la configuración de Vercel;
inicio de sesión con API simulada, recarga con sesión, conservación de filtros
y rechazo de destinos externos en Chromium. El workflow ejecuta esa prueba.
Falta comprobar los HTTP y el formulario en Vercel después de publicar.

Archivos: `src/app/app.routes.cloud.ts`, `src/app/auth/login.component.ts`,
`src/app/core/login-destination.ts`, `angular.json`, `vercel.json` y
`test/cloud-routing.test.cjs`.
