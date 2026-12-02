import { Component, inject, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PedidoService } from '../../services/pedido.service';
import { Producto } from '../../models/producto';

@Component({
  selector: 'app-nuevo-pedido',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './nuevo-pedido.html',
  styleUrl: './nuevo-pedido.scss'
})
export class NuevoPedido {
  public pedidoService = inject(PedidoService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  error = signal('');

  form = this.fb.group({
    direccionEntrega: ['', [Validators.required, Validators.maxLength(200)]],
    distritoEntrega: ['', [Validators.required, Validators.maxLength(80)]]
  });

  subtotal = computed(() =>
    this.pedidoService.carrito().reduce((acc, i) => acc + (i.producto.precio * i.cantidad), 0)
  );

  sumar(producto: Producto) {
    const localId = this.pedidoService.localIdCarrito();
    if (localId !== null) {
      this.pedidoService.agregarAlCarrito(producto, localId);
    }
  }

  restar(productoId: number) {
    this.pedidoService.disminuirCantidad(productoId);
  }

  quitar(productoId: number) {
    this.pedidoService.quitarDelCarrito(productoId);
  }

  confirmar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.pedidoService.carrito().length === 0) {
      this.error.set('Tu carrito está vacío. Agrega productos antes de confirmar.');
      return;
    }
    this.error.set('');

    const datos = {
      localId: this.pedidoService.localIdCarrito()!,
      direccionEntrega: (this.form.value.direccionEntrega ?? '').trim(),
      distritoEntrega: (this.form.value.distritoEntrega ?? '').trim(),
      items: this.pedidoService.carrito().map(i => ({ productoId: i.producto.id, cantidad: i.cantidad }))
    };

    this.pedidoService.crearPedido(datos).subscribe({
      next: () => {
        this.pedidoService.vaciarCarrito();
        this.router.navigate(['/pedidos/mis-pedidos']);
      },
      error: (err) => this.error.set(err.error?.mensaje || 'Error al crear el pedido')
    });
  }
}