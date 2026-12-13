import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Informa del tratamiento de datos sin exigir iniciar sesion. */
@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <main id="main-content">
      <a routerLink="/login">← Volver al inicio de sesión</a>
      <p class="eyebrow">ISTMANIA · DEMOSTRACIÓN ACADÉMICA</p>
      <h1>Política de privacidad</h1>
      <p>Actualizada el 12 de diciembre de 2026.</p>
      <h2>Finalidad y datos que se guardan</h2>
      <p>Esta réplica se utiliza para una demostración académica. Las pulperías, ventas,
         pedidos y saldos son ficticios y no tienen validez comercial. Registramos los datos
         de la cuenta, su rol y ruta, las sesiones y los mensajes enviados al chatbot.
         También guardamos los comprobantes de venta que adjuntes y la auditoría de altas
         comerciales. Las contraseñas se almacenan mediante un hash; no se muestran en los reportes.</p>
      <h2>Acceso y proveedores</h2>
      <p>El administrador gestiona las cuentas. Los reportes por ruta requieren una sesión
         y una asignación vigente. La aplicación utiliza Vercel, Render y Azure SQL para
         publicar el servicio y guardar los datos de la réplica; Brevo para recuperar
         contraseñas y, cuando se habilita, avisar al vendedor que su venta quedó guardada.
         Ese aviso incluye el número de venta y un enlace privado, sin datos del cliente,
         ubicación, productos ni importe. Si se activa la integración con OpenAI, los mensajes necesarios para
         esa consulta pueden enviarse al proveedor. Los comprobantes se guardan en la réplica
         y no se envían a OpenAI. La auditoría comercial la consulta el administrador.</p>
      <h2>Sesión y reportes</h2>
      <p>Si activas los avisos del celular, registramos la suscripción de ese dispositivo,
         vinculada a tu cuenta y sesión. El proveedor de notificaciones del navegador recibe
         un mensaje cifrado con el número de tu venta y un enlace protegido, sin datos de
         clientes, importes ni ubicación. El navegador pide permiso al pulsar Activar avisos.
         Puedes desactivarlos desde la app o los ajustes del dispositivo. No se envían nuevos
         avisos cuando la sesión está cerrada o vencida; al volver a entrar debes activarlos
         de nuevo. Las suscripciones desactivadas se conservan durante la evaluación.</p>
      <p>Al crear un cliente puedes guardar su ubicación de forma opcional. El navegador
         solicita permiso únicamente al pulsar Tomar ubicación actual; se guardan las
         coordenadas y, cuando está disponible, su precisión. Puedes ajustarlas o quitarlas
         antes de guardar. No hay seguimiento continuo. Los usuarios autorizados de la ruta
         y el administrador pueden verla desde las métricas. Al abrir Ver ubicación,
         compartes ese punto con Google Maps. Para esta demostración utiliza ubicaciones
         de ejemplo; puedes registrar el cliente sin proporcionar ubicación.</p>
      <p>El navegador conserva el token de acceso y los datos básicos de la sesión en su
         almacenamiento local. Usa Salir al terminar, especialmente en equipos compartidos.
         Los PDF descargados quedan bajo el control de quien los descarga.</p>
      <h2>Conservación y solicitudes</h2>
      <p>La instalación guarda el código y las imágenes públicas de la aplicación para abrirla
         sin conexión. No guarda respuestas privadas de la API en la caché de la PWA.
         Se cuentan errores por sección, sin enviar mensajes, contraseñas ni trazas del navegador.
         Las ventas y consultas actualizadas necesitan conexión.</p>
      <p>Los datos se conservan durante la evaluación del proyecto. No hay eliminación
         automática por plazo implementada. Para solicitar revisión, corrección o eliminación
         de tu cuenta, contacta al responsable que te proporcionó el acceso. La eliminación
         se revisa junto con los registros relacionados y las copias de respaldo.</p>
      <h2>Qué información ingresar</h2>
      <p>Usa datos ficticios para las pruebas. No ingreses contraseñas en el chat, datos
         bancarios, documentos personales ni información real de clientes de la empresa.</p>
    </main>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; padding: 2rem 1rem; background: #edf4f8; color: #17394b; }
    main { max-width: 760px; margin: auto; padding: clamp(1.5rem, 5vw, 3rem); border-radius: 20px; background: white; border-top: 5px solid #0b4b6a; }
    a { color: #08496c; text-underline-offset: 4px; }
    .eyebrow { margin-top: 2rem; font-size: .8rem; font-weight: 700; letter-spacing: .08em; }
    h1 { font-size: clamp(1.8rem, 5vw, 2.5rem); } h2 { margin-top: 1.8rem; font-size: 1.2rem; }
    p { line-height: 1.7; } a:focus-visible { outline: 3px solid #4d85aa; outline-offset: 4px; }
  `,
})
export class PrivacyComponent {}
