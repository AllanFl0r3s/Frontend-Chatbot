import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface AuditRow { id: string; createdAt: string; userId: number; route: string; action: string; record: string; detail: string; }
export interface AuditPage { month: string; rows: AuditRow[]; next: string|null; }

@Injectable({ providedIn: 'root' })
export class AuditService {
  private readonly http = inject(HttpClient);
  /** Consulta eventos; no hay operaciones para editar o borrar la auditoria. */
  list(month: string, action: string, route: string, before = '') {
    return this.http.get<AuditPage>(`${environment.apiUrl}/audit`, { params: { month, action, route, before } });
  }
}
