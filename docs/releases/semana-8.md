## Cambios

- Supervisor de consulta, permisos por ruta y sesiones revocables.
- Comprobantes privados PNG/JPG validados y guardados en SQL.
- Auditoria comercial de clientes, ventas y comprobantes, con filtros para administrador.
- Politica de privacidad, token publico y cabeceras de seguridad.
- Menu lateral por perfil y mensajes del chat tratados como texto.
- Export de metadatos reales, modelo actualizado y revision de amenazas.
- Moderacion externa sujeta a OPENAI_ENABLED; no envia mensajes si esta desactivado.

## Validacion

Los cinco recorridos y sus archivos de pantalla estan en docs/entrega-semana-8.md.
El pipeline comprueba frontend, backend fijado por SHA y SQL aislado, ademas de
la revision del historial con Gitleaks. El workflow de publicacion agrega los
enlaces del PR, CI y commit y requiere confirmacion de los recorridos HTTPS y
del formato del export. No equivale a una certificacion de ausencia de riesgos.

Persisten avisos de dependencias no criticos documentados; el JWT se conserva
en localStorage. La auditoria comercial no incluye login ni edicion de cuentas.
