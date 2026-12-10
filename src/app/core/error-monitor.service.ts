import { DestroyRef, Injectable, afterNextRender, inject } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ErrorMonitorService {
  private readonly destroy = inject(DestroyRef);
  constructor() {
    afterNextRender(() => {
      let sent = 0;
      const record = () => {
        if (!navigator.onLine || ++sent > 10) return;
        const prefix = location.pathname.split('/').filter(Boolean)[0];
        const route = [
          'auth',
          'chat',
          'sales',
          'clients',
          'metrics',
          'users',
          'audit',
          'dashboard',
        ].includes(prefix)
          ? prefix
          : 'other';
        // Solo el grupo de pantalla: nunca texto del error, tokens, cliente o URL completa.
        void fetch(environment.apiUrl + '/telemetry/errors', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ route }),
          keepalive: true,
        }).catch(() => {});
      };
      window.addEventListener('error', record);
      window.addEventListener('unhandledrejection', record);
      this.destroy.onDestroy(() => {
        window.removeEventListener('error', record);
        window.removeEventListener('unhandledrejection', record);
      });
    });
  }
}
