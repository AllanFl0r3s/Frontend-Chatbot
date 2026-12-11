import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { environment } from '../../environments/environment';
import { PlatformHeaderComponent } from '../shared/platform-header.component';
import { CORTES_ROUTES, routeLabel } from '../core/cortes-routes';
import { downloadBlob } from '../shared/download-blob';

export interface DashboardReport {
  month: string;
  route: string;
  from: string;
  to: string;
  updatedAt: string;
  source: string;
  keyMetric: { label: string; amount: number };
  sales: number;
  quantity: number;
  funnel: { label: string; count: number }[];
  notifications: { enabled: boolean; states: { state: string; count: number }[] };
  errors: { source: string; route: string; count: number; lastSeen: string }[];
}
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PlatformHeaderComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private readonly http = inject(HttpClient);
  readonly report = signal<DashboardReport | null>(null);
  readonly loading = signal(false);
  readonly downloading = signal(false);
  readonly error = signal('');
  readonly routes = CORTES_ROUTES;
  readonly routeLabel = routeLabel;
  readonly maxMonth = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Tegucigalpa',
    year: 'numeric',
    month: '2-digit',
  }).format(new Date());
  month = this.maxMonth;
  route = 'ALL';
  ngOnInit() {
    this.load();
  }
  load() {
    if (this.loading()) return;
    this.error.set('');
    this.report.set(null);
    this.loading.set(true);
    this.http
      .get<DashboardReport>(environment.apiUrl + '/dashboard/summary', {
        params: { month: this.month, route: this.route },
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (r) => this.report.set(r),
        error: () =>
          this.error.set('No se pudo cargar el panel. Revisa la conexión e intenta de nuevo.'),
      });
  }
  async download() {
    const report = this.report();
    if (!report || this.downloading()) return;
    this.downloading.set(true);
    this.error.set('');
    this.http
      .get(environment.apiUrl + '/dashboard/report.csv', {
        params: { month: report.month, route: report.route },
        responseType: 'blob',
      })
      .pipe(finalize(() => this.downloading.set(false)))
      .subscribe({
        next: (file) => downloadBlob(file, `panel-${report.route}-${report.month}.csv`),
        error: () => this.error.set('No se pudo descargar el reporte. Intenta de nuevo.'),
      });
  }
  percentage(count: number) {
    const first = this.report()?.funnel[0]?.count || 0;
    return first ? Math.round((count / first) * 100) : 0;
  }
}
