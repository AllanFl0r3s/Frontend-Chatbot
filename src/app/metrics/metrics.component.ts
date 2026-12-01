import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlatformHeaderComponent } from '../shared/platform-header.component';
import { finalize, Observable, Subscription, tap } from 'rxjs';
import { MetricsService, ProductMetrics, PurchaseMetrics } from './metrics.service';
import { routeLabel } from '../core/cortes-routes';

@Component({standalone:true,imports:[CommonModule,FormsModule,PlatformHeaderComponent],
  templateUrl:'./metrics.component.html',styleUrl:'./metrics.component.scss'})
export class MetricsComponent implements OnInit, OnDestroy {
  private readonly service = inject(MetricsService);
  private request?: Subscription;
  readonly maxMonth = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Tegucigalpa',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).slice(0,7);
  month = this.maxMonth;
  sort: 'amount'|'quantity' = 'amount';
  selectedView: 'clients'|'products' = 'clients';
  readonly data = signal<PurchaseMetrics|null>(null);
  readonly products = signal<ProductMetrics|null>(null);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly routeLabel = routeLabel;

  ngOnInit() { this.load(); }

  /** Cambia de ranking y conserva el mes seleccionado. */
  selectView(view: 'clients'|'products') {
    if (view === this.selectedView) return;
    this.selectedView = view;
    this.load();
  }
  /** Cancela la consulta anterior para evitar mostrar resultados de un filtro viejo. */
  load() {
    this.request?.unsubscribe();
    this.data.set(null);
    this.products.set(null);
    this.error.set('');
    if (!this.month) { this.error.set('Selecciona un mes para consultar.'); return; }
    this.loading.set(true);
    const query: Observable<unknown> = this.selectedView === 'products'
      ? this.service.products(this.month).pipe(tap(data => this.products.set(data)))
      : this.service.purchases(this.month,this.sort).pipe(tap(data => this.data.set(data)));
    this.request=query.pipe(finalize(()=>this.loading.set(false))).subscribe({
      error:response=>this.error.set(response.status===403
        ? 'No tienes una ruta asignada para consultar métricas. Solicita la asignación al administrador.'
        : response.status===400 ? 'Revisa el mes seleccionado. No se permiten meses futuros.'
        : 'No se pudieron cargar las métricas. Intenta de nuevo en unos momentos.'),
    });
  }
  ngOnDestroy() { this.request?.unsubscribe(); }
}
