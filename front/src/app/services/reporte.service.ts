import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReporteMarca } from '../models/reporte';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReporteService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/reportes`;

  obtenerReporte(): Observable<ReporteMarca[]> {
    return this.http.get<ReporteMarca[]>(`${this.url}/reservas`);
  }
}