import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PagoResponse } from '../models/pago';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PagoService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/pagos`;

  pagarReserva(reservaId: number, metodo: string): Observable<PagoResponse> {
    return this.http.post<PagoResponse>(`${this.url}/reserva/${reservaId}`, { metodo });
  }
  pagarPedido(pedidoId: number, metodo: string): Observable<PagoResponse> {
    return this.http.post<PagoResponse>(`${this.url}/pedido/${pedidoId}`, { metodo });
  }
}