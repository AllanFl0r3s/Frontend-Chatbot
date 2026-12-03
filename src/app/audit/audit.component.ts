import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, DestroyRef, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { PlatformHeaderComponent } from '../shared/platform-header.component';
import { CORTES_ROUTES } from '../core/cortes-routes';
import { AuditPage, AuditService } from './audit.service';

@Component({ standalone: true, imports: [CommonModule, FormsModule, RouterLink, PlatformHeaderComponent],
  templateUrl: './audit.component.html', styleUrl: '../metrics/metrics.component.scss' })
export class AuditComponent implements OnInit {
  private readonly api = inject(AuditService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  readonly maxMonth = new Date(Date.now() - 6 * 3600000).toISOString().slice(0, 7);
  month = this.maxMonth; action = ''; route = '';
  readonly routes = CORTES_ROUTES;
  readonly labels: Record<string, string> = { CLIENTE_CREADO: 'Cliente creado', VENTA_REGISTRADA: 'Venta registrada', COMPROBANTE_ADJUNTADO: 'Comprobante adjuntado' };
  readonly data = signal<AuditPage|null>(null);
  readonly loading = signal(false);
  readonly error = signal('');

  ngOnInit() { if (isPlatformBrowser(this.platformId)) this.load(); }

  /** Los filtros aplican a cada consulta; solo el administrador recibe registros de la API. */
  load(before = '') {
    if (this.loading()) return;
    this.loading.set(true); this.error.set(''); this.data.set(null);
    this.api.list(this.month, this.action, this.route, before).pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.loading.set(false))).subscribe({
      next: data => this.data.set(data),
      error: response => this.error.set(response.status === 403 ? 'La auditoría requiere una cuenta administradora.' : 'No fue posible consultar la auditoría. Revisa los filtros e intenta de nuevo.'),
    });
  }
}
