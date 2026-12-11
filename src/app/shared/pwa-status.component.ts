import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
type InstallEvent = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> };
@Component({
  selector: 'app-pwa-status',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pwa-status.component.html',
  styleUrl: './pwa-status.component.scss',
})
export class PwaStatusComponent {
  readonly online = signal(true);
  readonly installed = signal(false);
  readonly installEvent = signal<InstallEvent | undefined>(undefined);
  readonly helpOpen = signal(false);
  readonly prompting = signal(false);
  readonly installError = signal('');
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
        this.helpOpen.set(false);
      };
      connection();
      this.installed.set(
        matchMedia('(display-mode: standalone)').matches ||
          (navigator as Navigator & { standalone?: boolean }).standalone === true,
      );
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
    if (this.prompting()) return;
    const event = this.installEvent();
    this.installError.set('');
    if (!event) {
      this.helpOpen.update((open) => !open);
      return;
    }
    this.prompting.set(true);
    try {
      await event.prompt();
      await event.userChoice;
    } catch {
      this.installError.set(
        'No se pudo abrir la instalación. Podés hacerlo desde el menú del navegador.',
      );
      this.helpOpen.set(true);
    } finally {
      this.installEvent.set(undefined);
      this.prompting.set(false);
    }
  }
}
