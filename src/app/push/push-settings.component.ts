import { CommonModule } from '@angular/common';
import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SwPush } from '@angular/service-worker';
import { firstValueFrom, take, timeout } from 'rxjs';
import { environment } from '../../environments/environment';
@Component({
  selector: 'app-push-settings',
  standalone: true,
  imports: [CommonModule],
  template: ` <section class="push-settings" aria-labelledby="push-title">
    <div>
      <span class="eyebrow">Avisos en tu celular</span>
      <h2 id="push-title">Enterate cuando tu venta quede guardada</h2>
      <p>
        Recibí una notificación de Istmania en este dispositivo. Solo se avisa de tus propias
        ventas.
      </p>
    </div>
    <p *ngIf="loading()" role="status">Comprobando los avisos…</p>
    <ng-container *ngIf="!loading()">
      <p *ngIf="!supported()" class="hint">
        Abrí la aplicación publicada en Chrome o desde su icono para habilitar las notificaciones.
        En iPhone se necesita abrirla desde la pantalla de inicio.
      </p>
      <p *ngIf="supported() && !available()" class="hint">
        Los avisos del celular todavía no están habilitados en el servidor.
      </p>
      <div *ngIf="available()" class="actions">
        <button *ngIf="!active()" type="button" (click)="activate()" [disabled]="busy()">
          {{ busy() ? 'Activando…' : 'Activar avisos' }}
        </button>
        <ng-container *ngIf="active()"
          ><span class="active">Avisos activados</span
          ><button type="button" (click)="test()" [disabled]="busy()">Enviar prueba</button
          ><button class="secondary" type="button" (click)="disable()" [disabled]="busy()">
            Desactivar
          </button></ng-container
        >
      </div>
    </ng-container>
    <p *ngIf="message()" role="status" class="hint">{{ message() }}</p>
    <p *ngIf="error()" role="alert" class="error">{{ error() }}</p>
    <small *ngIf="active()"
      >Al cerrar o vencer la sesión se dejan de enviar avisos. Al volver a entrar, activalos de
      nuevo.</small
    >
  </section>`,
  styles: `
    :host {
      display: block;
      margin: 1.25rem 0;
    }
    .push-settings {
      padding: 1.25rem;
      background: white;
      border: 1px solid #cbdde9;
      border-radius: 14px;
      border-left: 4px solid #08496c;
      color: #17394b;
      font-family: 'Segoe UI', sans-serif;
    }
    .eyebrow {
      color: #08496c;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      font-size: 0.7rem;
      font-weight: 700;
    }
    h2 {
      font-size: 1.05rem;
      margin: 0.5rem 0;
    }
    p,
    small {
      color: #526a7b;
      line-height: 1.6;
      font-size: 0.85rem;
      margin: 0.5rem 0;
    }
    .actions {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-top: 1rem;
    }
    button {
      min-height: 46px;
      border: 1px solid #08496c;
      border-radius: 10px;
      background: #08496c;
      color: white;
      padding: 0.7rem 1rem;
      font: inherit;
      font-size: 0.9rem;
      cursor: pointer;
    }
    button:disabled {
      opacity: 0.6;
      cursor: wait;
    }
    .secondary {
      color: #08496c;
      background: white;
    }
    .active {
      background: #edf7f2;
      color: #2c644b;
      border-radius: 20px;
      padding: 0.4rem 0.7rem;
      font-size: 0.8rem;
    }
    .error {
      color: #9f3226;
      background: #fff0ef;
      padding: 0.8rem;
      border-radius: 8px;
    }
    button:focus-visible {
      outline: 3px solid #d72143;
      outline-offset: 3px;
    }
    @media (max-width: 600px) {
      .actions {
        align-items: stretch;
        flex-direction: column;
      }
      .actions button {
        width: 100%;
      }
      .active {
        align-self: flex-start;
      }
    }
  `,
})
export class PushSettingsComponent {
  private readonly http = inject(HttpClient);
  private readonly sw = inject(SwPush, { optional: true });
  private readonly destroy = inject(DestroyRef);
  readonly loading = signal(true);
  readonly supported = signal(false);
  readonly available = signal(false);
  readonly active = signal(false);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly error = signal('');
  private key = '';
  private subscription: PushSubscription | null = null;
  private live = true;
  constructor() {
    this.destroy.onDestroy(() => (this.live = false));
    afterNextRender(() => void this.initialize());
  }
  private api<T>(path: string, body?: unknown, method = 'POST') {
    return firstValueFrom(
      this.http
        .request<T>(method, environment.apiUrl + '/push/' + path, { ...(body ? { body } : {}) })
        .pipe(timeout(12000)),
    );
  }
  private async initialize() {
    try {
      this.supported.set(
        !!this.sw?.isEnabled &&
          'Notification' in window &&
          'PushManager' in window &&
          window.isSecureContext,
      );
      if (!this.supported()) return;
      const config = await this.api<{ enabled: boolean; publicKey: string | null }>(
        'config',
        undefined,
        'GET',
      );
      if (!this.live) return;
      this.available.set(config.enabled);
      this.key = config.publicKey || '';
      if (!config.enabled) return;
      this.subscription = await firstValueFrom(this.sw!.subscription.pipe(take(1), timeout(10000)));
      if (this.subscription && this.live) {
        const state = await this.api<{ active: boolean }>('status', {
          endpoint: this.subscription.endpoint,
        });
        if (this.live) this.active.set(state.active && Notification.permission === 'granted');
      }
    } catch {
      if (this.live)
        this.error.set(
          'No fue posible comprobar los avisos. Volvé a abrir esta pantalla con conexión.',
        );
    } finally {
      if (this.live) this.loading.set(false);
    }
  }
  async activate() {
    if (this.busy() || !this.sw || !this.key) return;
    this.error.set('');
    this.message.set('');
    if (Notification.permission === 'denied') {
      this.error.set(
        'Las notificaciones están bloqueadas. Permitilas en la configuración de este sitio en Chrome o en los ajustes de la app.',
      );
      return;
    }
    this.busy.set(true);
    try {
      const subscription = await this.sw.requestSubscription({ serverPublicKey: this.key });
      await this.api('subscriptions', subscription.toJSON());
      this.subscription = subscription;
      this.active.set(true);
      this.message.set('Avisos activados. Pulsá Enviar prueba para comprobarlos.');
    } catch (e: any) {
      this.error.set(
        e?.error?.message ||
          'No se pudieron activar los avisos. Revisá el permiso de notificaciones y la conexión.',
      );
    } finally {
      this.busy.set(false);
    }
  }
  async test() {
    if (!this.subscription || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.message.set('');
    try {
      await this.api('test', { endpoint: this.subscription.endpoint });
      this.message.set(
        'Prueba en cola. Puede tardar un minuto en aparecer en la barra de notificaciones.',
      );
    } catch (e: any) {
      this.error.set(e?.error?.message || 'No se pudo solicitar la prueba. Intentá de nuevo.');
    } finally {
      this.busy.set(false);
    }
  }
  async disable() {
    if (!this.subscription || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await this.api('subscriptions', { endpoint: this.subscription.endpoint }, 'DELETE');
      this.active.set(false);
      await this.sw?.unsubscribe();
      this.subscription = null;
      this.message.set('Avisos desactivados en este dispositivo.');
    } catch {
      this.error.set('No se pudo completar la desactivación. Intentá de nuevo.');
    } finally {
      this.busy.set(false);
    }
  }
}
