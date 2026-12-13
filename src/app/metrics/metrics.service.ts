import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { ClientLocation } from '../core/client-location';
import { timeout } from 'rxjs';

export interface PurchaseMetrics {
  sort: 'amount' | 'quantity';
  route: string;
  month: string;
  from: string;
  to: string;
  updatedAt: string;
  source: string;
  limit: number;
  totals: { amount: number; quantity: number; clients: number; records: number };
  rows: {
    code: string;
    name: string;
    amount: number;
    quantity: number;
    records: number;
    lastPurchase?: string | null;
    zone?: string | null;
    location?: ClientLocation | null;
  }[];
}

export interface ProductMetrics extends Omit<PurchaseMetrics, 'totals' | 'rows'> {
  totals: { amount: number; quantity: number; products: number; records: number };
  rows: {
    code: string;
    name: string;
    amount: number;
    quantity: number;
    records: number;
    lastSale: string;
  }[];
}

@Injectable({ providedIn: 'root' })
export class MetricsService {
  private readonly http = inject(HttpClient);
  /** El servidor determina la ruta desde la sesión y valida los filtros. */
  purchases(month: string, sort: 'amount' | 'quantity', route?: string) {
    return this.http
      .get<PurchaseMetrics>(`${environment.apiUrl}/metrics/purchases`, {
        params: { month, sort, ...(route ? { route } : {}) },
      })
      .pipe(timeout(20000));
  }

  /** Consulta el top por cantidad; el servidor autoriza la ruta en cada petición. */
  products(month: string, route?: string) {
    return this.http
      .get<ProductMetrics>(`${environment.apiUrl}/metrics/products`, {
        params: { month, ...(route ? { route } : {}) },
      })
      .pipe(timeout(20000));
  }

  /** Descarga con el JWT habitual; el servidor consulta los datos y verifica el vendedor. */
  salesPdf(
    month: string,
    view: 'clients' | 'products',
    sort: 'amount' | 'quantity',
    route?: string,
  ) {
    return this.http.get(`${environment.apiUrl}/metrics/sales.pdf`, {
      params: { month, view, sort, ...(route ? { route } : {}) },
      responseType: 'blob',
    });
  }
}
