import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Mantiene la misma marca y navegación en las pantallas de clientes y métricas. */
@Component({
  selector: 'app-platform-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="platform-header">
      <div class="platform-header__inner">
        <a routerLink="/chat" class="platform-brand" aria-label="Istmania, volver al chat">
          <span class="platform-logo"><img src="assets/istmania-logo-grande.webp" alt="Istmania" width="164" height="52"></span>
          <span><strong>Istmania Chatbot</strong><small>{{ subtitle() }}</small></span>
        </a>
        <a routerLink="/chat" class="platform-back">Volver al chat</a>
      </div>
    </header>
  `,
  styleUrl: './platform-header.component.scss',
})
export class PlatformHeaderComponent {
  readonly subtitle = input('Asistente comercial');
}
