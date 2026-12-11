import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

type InstallEvent = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> };

@Component({
  selector: 'app-pwa-status',
  standalone: true,
  imports: [CommonModule],
  template: `
    <aside *ngIf="!online()" class="connection" role="status">
      Sin conexión. Necesitas internet para guardar ventas y consultar datos actuales.
      <a href="/offline.html">Qué puedo hacer</a>
    </aside>
    <details *ngIf="showInstall()" class="install">
      <summary>Instalar app</summary>
      <p>
        Android: abre el menú del navegador y elige Instalar aplicación. iPhone: abre el sitio en
        Safari, pulsa Compartir y Agregar a inicio.
      </p>
      <button *ngIf="installEvent()" type="button" (click)="install()">Instalar Istmania</button
      ><span *ngIf="installed()">La aplicación está instalada en este navegador.</span>
    </details>
  `,
  styles: `
    :host {
      display: block;
    }
    .connection {
      padding: 0.8rem 1rem;
      background: #fff6da;
      color: #684b13;
      font: 16px/1.5 system-ui;
    }
    .connection a {
      color: inherit;
      text-decoration: underline;
    }
    .install {
      padding: 0.35rem 1rem;
      background: #edf3f8;
      color: #17394b;
      font: 14px/1.5 system-ui;
    }
    .install summary {
      cursor: pointer;
      min-height: 44px;
      display: list-item;
      align-content: center;
    }
    .install p {
      max-width: 760px;
    }
    button {
      min-height: 44px;
      background: #08496c;
      color: white;
      border: 0;
      border-radius: 8px;
      padding: 0.6rem 1rem;
      font: inherit;
    }
    a:focus-visible,
    summary:focus-visible,
    button:focus-visible {
      outline: 3px solid #d72143;
      outline-offset: 3px;
    }
  `,
})
export class PwaStatusComponent {
  readonly online = signal(true);
  readonly installed = signal(false);
  readonly installEvent = signal<InstallEvent | undefined>(undefined);
  private readonly router = inject(Router, { optional: true });
  private readonly destroy = inject(DestroyRef);
  constructor() {
    afterNextRender(() => {
      const connection = () => this.online.set(navigator.onLine);
      const prompt = (event: Event) => {
        event.preventDefault();
        this.installEvent.set(event as InstallEvent);
      };
      const installed = () => {
        this.installed.set(true);
        this.installEvent.set(undefined);
      };
      connection();
      this.installed.set(matchMedia('(display-mode: standalone)').matches);
      window.addEventListener('online', connection);
      window.addEventListener('offline', connection);
      window.addEventListener('beforeinstallprompt', prompt);
      window.addEventListener('appinstalled', installed);
      this.destroy.onDestroy(() => {
        window.removeEventListener('online', connection);
        window.removeEventListener('offline', connection);
        window.removeEventListener('beforeinstallprompt', prompt);
        window.removeEventListener('appinstalled', installed);
      });
    });
  }
  showInstall() {
    return ['', '/', '/login'].includes((this.router?.url || '/login').split('?')[0]);
  }
  async install() {
    const event = this.installEvent();
    if (!event) return;
    await event.prompt();
    await event.userChoice;
    this.installEvent.set(undefined);
  }
}
