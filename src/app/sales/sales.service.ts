import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface SaleOptions { route: string; date: string; warehouse?: {code: string; name: string}; clients: {code: string; name: string}[]; products: {code: string; name: string; unitPrice: string; available: number | null; minimum: number | null}[]; }
export interface SaleInput { clientCode: string; productCode: string; quantity: number; unitPrice: string; requestId: string; }
export interface SavedSale { id: number; route: string; date: string; clientCode: string; clientName: string; productCode: string; productName: string; quantity: number; unitPrice: string; total: string; stockBefore?: number | null; stockRemaining?: number | null; stockMinimum?: number | null; stockWarehouse?: string | null; }

@Injectable({providedIn: 'root'})
export class SalesService {
  private readonly http = inject(HttpClient);
  /** El backend consulta la ruta actual y devuelve solamente sus pulperías. */
  options() { return this.http.get<SaleOptions>(`${environment.apiUrl}/sales/options`); }
  /** La ruta, fecha y vendedor no forman parte de los datos editables. */
  create(input: SaleInput) { return this.http.post<SavedSale>(`${environment.apiUrl}/sales`, input); }
}
