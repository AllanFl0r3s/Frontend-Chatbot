import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SwPush } from '@angular/service-worker';
import { of } from 'rxjs';
import { PushSettingsComponent } from './push-settings.component';
describe('Permiso y registro de avisos del dispositivo', () => {
  let component: PushSettingsComponent, http: HttpTestingController, sw: any;
  let globalNotification: PropertyDescriptor | undefined;
  let windowNotification: PropertyDescriptor | undefined;
  let manager: PropertyDescriptor | undefined;
  let secure: PropertyDescriptor | undefined;
  const subscription = {
    endpoint: 'https://fcm.googleapis.com/fcm/send/browser-ci',
    toJSON: () => ({
      endpoint: 'https://fcm.googleapis.com/fcm/send/browser-ci',
      keys: { p256dh: 'public', auth: 'test' },
    }),
  };
  beforeEach(() => {
    globalNotification = Object.getOwnPropertyDescriptor(globalThis, 'Notification');
    windowNotification = Object.getOwnPropertyDescriptor(window, 'Notification');
    manager = Object.getOwnPropertyDescriptor(window, 'PushManager');
    secure = Object.getOwnPropertyDescriptor(window, 'isSecureContext');
    Object.defineProperty(globalThis, 'Notification', {
      value: { permission: 'granted' },
      configurable: true,
    });
    Object.defineProperty(window, 'Notification', {
      value: (globalThis as any).Notification,
      configurable: true,
    });
    Object.defineProperty(window, 'PushManager', { value: {}, configurable: true });
    Object.defineProperty(window, 'isSecureContext', { value: true, configurable: true });
    sw = {
      isEnabled: true,
      subscription: of(null),
      requestSubscription: jasmine.createSpy('requestSubscription').and.resolveTo(subscription),
      unsubscribe: jasmine.createSpy('unsubscribe').and.resolveTo(undefined),
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: SwPush, useValue: sw },
      ],
    });
    component = TestBed.runInInjectionContext(() => new PushSettingsComponent());
    http = TestBed.inject(HttpTestingController);
  });
  const restore = (target: any, key: string, value: PropertyDescriptor | undefined) => {
    if (value) Object.defineProperty(target, key, value);
    else delete target[key];
  };
  afterEach(() => {
    http.verify();
    TestBed.resetTestingModule();
    restore(window, 'PushManager', manager);
    restore(window, 'isSecureContext', secure);
    restore(globalThis, 'Notification', globalNotification);
    restore(window, 'Notification', windowNotification);
  });
  async function initialize() {
    const pending = (component as any).initialize();
    http
      .expectOne((r) => r.url.endsWith('/push/config'))
      .flush({ enabled: true, publicKey: 'server-public-key' });
    await pending;
  }
  it('cargar la pantalla no pide permiso; el clic registra solo la suscripción del navegador', async () => {
    await initialize();
    expect(sw.requestSubscription).not.toHaveBeenCalled();
    const pending = component.activate();
    await Promise.resolve();
    const save = http.expectOne((r) => r.url.endsWith('/push/subscriptions'));
    expect(save.request.body).toEqual(subscription.toJSON());
    expect(save.request.body.userId).toBeUndefined();
    save.flush({ active: true });
    await pending;
    expect(component.active()).toBeTrue();
  });
  it('si el permiso está bloqueado explica cómo habilitarlo sin insistir con el diálogo', async () => {
    await initialize();
    (globalThis as any).Notification.permission = 'denied';
    await component.activate();
    expect(sw.requestSubscription).not.toHaveBeenCalled();
    expect(component.error()).toContain('bloqueadas');
    expect(component.active()).toBeFalse();
  });
  it('una prueba confirma que quedó en cola, sin afirmar que ya llegó al teléfono', async () => {
    await initialize();
    const activating = component.activate();
    await Promise.resolve();
    http.expectOne((r) => r.url.endsWith('/push/subscriptions')).flush({ active: true });
    await activating;
    const sending = component.test();
    const request = http.expectOne((r) => r.url.endsWith('/push/test'));
    expect(request.request.body).toEqual({ endpoint: subscription.endpoint });
    request.flush({ queued: true });
    await sending;
    expect(component.message()).toContain('Prueba en cola');
    expect(component.busy()).toBeFalse();
  });
});
