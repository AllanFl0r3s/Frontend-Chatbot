import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface PurchaseMetrics {
  sort: 'amount'|'quantity';
  route: string; month: string; from: string; to: string; updatedAt: string; source: string; limit: number;
  totals: { amount: number; quantity: number; clients: number; records: number };
  rows: { code: string; name: string; amount: number; quantity: number; records: number; lastPurchase?: string | null }[];
}

@Injectable({providedIn:'root'})
export class MetricsService {
  private readonly http = inject(HttpClient);
  /** El servidor determina la ruta desde la sesión y valida los filtros. */
  purchases(month: string, sort: 'amount'|'quantity') {
    return this.http.get<PurchaseMetrics>(`${environment.apiUrl}/metrics/purchases`, {params:{month,sort}});
  }
}
