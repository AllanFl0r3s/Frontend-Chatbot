import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface ClientRoute { route: string; municipality: string; department: string; }
export interface CreatedClient extends ClientRoute { code: string; name: string; zone: string; }

@Injectable({providedIn: 'root'})
export class ClientsService {
  private readonly http = inject(HttpClient);
  /** Consulta la ruta vigente desde el servidor, no desde datos guardados en el navegador. */
  context() { return this.http.get<ClientRoute>(`${environment.apiUrl}/clients/context`); }

  /** El código y la ruta quedan a cargo del backend; requestId evita duplicar reintentos. */
  create(input: { nombre: string; zona: string; requestId: string }) {
    return this.http.post<CreatedClient>(`${environment.apiUrl}/clients`, input);
  }
}
