import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface ReceiptSale { id: number; date: string; clientCode: string; clientName: string; productName: string; total: string; receiptId: string|null; }
export interface ReceiptHistory { route: string; month: string; limit: number; rows: ReceiptSale[]; }
export interface SavedReceipt { id: string; saleId: number; size: number; uploadedAt: string; }

@Injectable({ providedIn: 'root' })
export class SalesReceiptsService {
  private readonly http = inject(HttpClient);
  /** La API fija la cuenta y su ruta; no se envian como filtros. */
  history(month: string) { return this.http.get<ReceiptHistory>(`${environment.apiUrl}/sales/history`, { params: { month } }); }
  upload(saleId: number, file: File) {
    const data = new FormData(); data.append('file', file);
    return this.http.post<SavedReceipt>(`${environment.apiUrl}/sales/${saleId}/receipt`, data);
  }
  download(saleId: number) { return this.http.get(`${environment.apiUrl}/sales/${saleId}/receipt`, { responseType: 'blob' }); }
}
