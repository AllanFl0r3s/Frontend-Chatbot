# Guion de demostración del producto

Preparado el 16/12/2026. Duración sugerida: 8 a 10 minutos. Complemento de [manual por rol](manual.md). Este documento es un guion de ensayo; no acredita publicación de una presentación ni una validación nueva en producción.

## Preparación

Usar cuentas de demostración para administrador, vendedor y supervisor, con datos ficticios. Confirmar sus nombres y rutas antes del ensayo; entregar contraseñas al docente por un canal privado. No usar las cuentas CI como si fueran cuentas publicadas.

Preparar el teléfono con internet, permiso de notificaciones y una cuenta de vendedor con acceso a S01 para los ejemplos. Elegir una pulpería y un producto con stock suficiente. Tener una imagen ficticia pequeña del comprobante y cerrar sesión al cambiar de rol.

## Paso 1. Ingreso y problema que resuelve, un minuto

URL: https://frontend-chatbot-alpha-six.vercel.app/login

Decir: “Este asistente reúne consultas comerciales y operaciones de demostración para vendedores, supervisores y administradores. Utiliza datos ficticios para probar la solución sin afectar la información real de Istmania”.

Ingresar como vendedor. Mostrar el menú y explicar que las opciones dependen del rol y que el servidor comprueba los permisos.

## Paso 2. Consulta comercial y lectura de resultados, dos minutos

URL: https://frontend-chatbot-alpha-six.vercel.app/chat

Consultar stock de PT990000001. Volver con menu y mostrar cartera o cotizaciones. Para comparar solicitado y aprobado, usar CT12-S01-01 y CT12-S01-02 según los pasos del submenú.

Decir: “Los resultados separan producto, cliente, estado e importes. El total proyectado no confirma una aprobación. Estos documentos están preparados en la base de demostración”.

Abrir Información de la consulta y explicar ruta, período y diferencia entre fecha consultada y sincronización. No presentar la proyección como un modelo predictivo de IA entrenado.

## Paso 3. Venta, inventario y comprobante, tres minutos

URL: https://frontend-chatbot-alpha-six.vercel.app/sales/new

Registrar una venta ficticia pequeña. Mostrar número y existencias restantes en bodega central; descargar el recibo PNG. Abrir Adjuntar comprobante o Mis ventas, seleccionar la venta y guardar la imagen. Descargarla para comprobar el resultado.

Pantalla de apoyo: https://frontend-chatbot-alpha-six.vercel.app/sales/receipts

Decir: “Aquí sí se guarda una operación de prueba y se actualiza el inventario. El servidor rechaza vender más de lo disponible. El recibo generado puede conservarse como comprobante de esa venta”.

Si se activaron los avisos, mostrar la notificación recibida. Si tarda, continuar y revisar después; comprobar la venta antes de repetirla.

## Paso 4. Métricas, roles y control, dos a cuatro minutos

URL: https://frontend-chatbot-alpha-six.vercel.app/metrics

Consultar el mes de la venta. Mostrar pulperías y productos, y descargar PDF. Cambiar al supervisor para mostrar consulta de su ruta y ausencia de operaciones de escritura. Con administrador, mostrar panel, CSV y el evento de la venta o del comprobante en auditoría.

Pantallas de apoyo: /dashboard y /audit, con sesión administradora.

Decir: “El vendedor realiza la operación, el supervisor sigue la ruta y el administrador revisa resultados y trazabilidad. El alcance empresarial siguiente es integrar fuentes autorizadas, validar reglas con cada área y realizar una prueba piloto”.

## Cierre y preguntas

La demo implementa doce opciones de consulta y los formularios de clientes, ventas y comprobantes. Cotizaciones, cobros y agenda se consultan sobre registros preparados; no se afirma que existan formularios para crearlos o aprobarlos. Los documentos F12, CT12 y RC12 son ficticios.

La demostración no acredita integración definitiva con los sistemas de la empresa. Tampoco incluye lector de códigos de barras u OCR. Android se probó físicamente; iPhone no cuenta con prueba física acreditada.

Al finalizar, cerrar las tres sesiones utilizadas y conservar evidencia del recorrido que realmente se hizo.
