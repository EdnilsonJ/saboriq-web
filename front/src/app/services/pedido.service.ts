import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PedidoResponse, PedidoRequest } from '../models/pedido';
import { Producto } from '../models/producto';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PedidoService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/pedidos`;

  carrito = signal<{ producto: Producto; cantidad: number }[]>([]);
  localIdCarrito = signal<number | null>(null);

  agregarAlCarrito(producto: Producto, localId: number) {
    if (this.localIdCarrito() !== null && this.localIdCarrito() !== localId) {
      this.carrito.set([]);
    }
    this.localIdCarrito.set(localId);

    const actual = this.carrito();
    const existe = actual.some(i => i.producto.id === producto.id);
    if (existe) {
      this.carrito.set(
        actual.map(i => i.producto.id === producto.id ? { ...i, cantidad: i.cantidad + 1 } : i)
      );
    } else {
      this.carrito.set([...actual, { producto, cantidad: 1 }]);
    }
  }

  disminuirCantidad(productoId: number) {
    const actual = this.carrito();
    const item = actual.find(i => i.producto.id === productoId);
    if (!item) return;

    if (item.cantidad > 1) {
      this.carrito.set(
        actual.map(i => i.producto.id === productoId ? { ...i, cantidad: i.cantidad - 1 } : i)
      );
    } else {
      this.quitarDelCarrito(productoId);
    }
  }

  quitarDelCarrito(productoId: number) {
    const restante = this.carrito().filter(i => i.producto.id !== productoId);
    this.carrito.set(restante);
    if (restante.length === 0) {
      this.localIdCarrito.set(null);
    }
  }

  vaciarCarrito() {
    this.carrito.set([]);
    this.localIdCarrito.set(null);
  }

  crearPedido(datos: PedidoRequest): Observable<PedidoResponse> {
    return this.http.post<PedidoResponse>(this.url, datos);
  }

  misPedidos(): Observable<PedidoResponse[]> {
    return this.http.get<PedidoResponse[]>(`${this.url}/mios`);
  }
}