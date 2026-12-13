import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { PlatformHeaderComponent } from '../shared/platform-header.component';
import { finalize, Observable, Subscription, tap } from 'rxjs';
import { MetricsService, ProductMetrics, PurchaseMetrics } from './metrics.service';
import { CORTES_ROUTES, routeLabel } from '../core/cortes-routes';
import { AuthService } from '../core/auth.service';
import { clientMapUrl } from '../core/client-location';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, PlatformHeaderComponent],
  templateUrl: './metrics.component.html',
  styleUrl: './metrics.component.scss',
})
export class MetricsComponent implements OnInit, OnDestroy {
  private readonly service = inject(MetricsService);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  readonly isAdmin = computed(() => this.auth.user()?.roleId === 1);
  readonly routes = CORTES_ROUTES;
  selectedRoute = 'ALL';
  private request?: Subscription;
  private pdfRequest?: Subscription;
  readonly maxMonth = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Tegucigalpa',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(new Date())
    .slice(0, 7);
  month = this.maxMonth;
  sort: 'amount' | 'quantity' = 'amount';
  selectedView: 'clients' | 'products' = 'clients';
  readonly data = signal<PurchaseMetrics | null>(null);
  readonly products = signal<ProductMetrics | null>(null);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly downloading = signal(false);
  readonly downloadError = signal('');
  readonly routeLabel = routeLabel;
  readonly mapUrl = clientMapUrl;

  /** Al volver de una venta abre sus productos y el mes en que se guardó. */
  ngOnInit() {
    const params = this.route.snapshot.queryParamMap,
      month = params.get('month');
    if (params.get('view') === 'products') this.selectedView = 'products';
    if (month && /^(20\d{2}|2100)-(0[1-9]|1[0-2])$/.test(month) && month <= this.maxMonth)
      this.month = month;
    this.load();
  }

  /** Cambia de ranking y conserva el mes seleccionado. */
  selectView(view: 'clients' | 'products') {
    if (view === this.selectedView) return;
    this.selectedView = view;
    this.load();
  }
  /** Cancela la consulta anterior para evitar mostrar resultados de un filtro viejo. */
  load() {
    this.request?.unsubscribe();
    this.pdfRequest?.unsubscribe();
    this.downloadError.set('');
    this.data.set(null);
    this.products.set(null);
    this.error.set('');
    if (!this.month) {
      this.error.set('Selecciona un mes para consultar.');
      return;
    }
    this.loading.set(true);
    const scope = this.isAdmin() ? this.selectedRoute : undefined;
    const query: Observable<unknown> =
      this.selectedView === 'products'
        ? this.service.products(this.month, scope).pipe(tap((data) => this.products.set(data)))
        : this.service
            .purchases(this.month, this.sort, scope)
            .pipe(tap((data) => this.data.set(data)));
    this.request = query.pipe(finalize(() => this.loading.set(false))).subscribe({
      error: (response) =>
        this.error.set(
          response.name === 'TimeoutError'
            ? 'La consulta está tardando más de lo esperado. Comprueba tu conexión y pulsa Consultar para reintentar.'
            : response.status === 403
              ? this.isAdmin()
                ? 'No tienes permiso para consultar este reporte. Revisa tu sesión.'
                : 'No tienes una ruta asignada para consultar métricas. Solicita la asignación al administrador.'
              : response.status === 400
                ? this.isAdmin()
                  ? 'Revisa el mes y la ruta seleccionados. No se permiten meses futuros.'
                  : 'Revisa el mes seleccionado. No se permiten meses futuros.'
                : 'No se pudieron cargar las métricas. Intenta de nuevo en unos momentos.',
        ),
    });
  }
  /** Exporta el período y orden del resultado visible, aunque se hayan editado filtros sin consultar. */
  downloadPdf() {
    const report = this.selectedView === 'products' ? this.products() : this.data();
    if (!report || this.loading() || this.downloading()) return;
    const view = this.selectedView;
    this.downloadError.set('');
    this.downloading.set(true);
    this.pdfRequest = this.service
      .salesPdf(report.month, view, report.sort, this.isAdmin() ? report.route : undefined)
      .pipe(finalize(() => this.downloading.set(false)))
      .subscribe({
        next: (file) => {
          if (file.type !== 'application/pdf') {
            this.downloadError.set('El servidor no devolvió un PDF válido. Intenta de nuevo.');
            return;
          }
          const url = URL.createObjectURL(file);
          const link = document.createElement('a');
          link.href = url;
          link.download = `ventas-${report.route}-${report.month}-${view === 'products' ? 'productos' : 'pulperias'}.pdf`;
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
        error: (response) =>
          this.downloadError.set(
            response.status === 403
              ? this.isAdmin()
                ? 'No tienes permiso para descargar este reporte. Revisa tu sesión.'
                : 'No tienes una ruta disponible para descargar el reporte. Solicita la asignación al administrador.'
              : 'No fue posible descargar el PDF. Intenta de nuevo.',
          ),
      });
  }
  ngOnDestroy() {
    this.request?.unsubscribe();
    this.pdfRequest?.unsubscribe();
  }
}
