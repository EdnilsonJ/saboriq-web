import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PedidoService } from '../../services/pedido.service';
import { PagoService } from '../../services/pago.service';
import { PedidoResponse } from '../../models/pedido';

@Component({
  selector: 'app-mis-pedidos',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './mis-pedidos.html',
  styleUrl: './mis-pedidos.scss'
})
export class MisPedidos implements OnInit {
  private pedidoService = inject(PedidoService);
  private pagoService = inject(PagoService);
  private fb = inject(FormBuilder);

  pedidos = signal<PedidoResponse[]>([]);
  pedidoPagandoId = signal<number | null>(null);
  cargandoPago = signal(false);
  error = signal('');
  mensaje = signal('');

  pasos = ['PENDIENTE', 'PAGADO', 'EN_PREPARACION', 'EN_CAMINO', 'ENTREGADO'];

  formPago = this.fb.group({
    metodo: ['YAPE', [Validators.required]],
    titular: [''],
    numeroTarjeta: [''],
    vencimiento: [''],
    cvv: ['']
  });

  ngOnInit() {
    this.cargar();
    this.formPago.controls.metodo.valueChanges.subscribe(m => {
      this.actualizarValidadoresTarjeta(m ?? 'YAPE');
    });
  }

  cargar() {
    this.pedidoService.misPedidos().subscribe({
      next: d => this.pedidos.set(d),
      error: () => this.error.set('No se pudieron cargar los pedidos')
    });
  }

  abrirPago(pedidoId: number) {
    this.error.set('');
    this.mensaje.set('');
    this.pedidoPagandoId.set(pedidoId);
    this.formPago.reset({
      metodo: 'YAPE',
      titular: '',
      numeroTarjeta: '',
      vencimiento: '',
      cvv: ''
    });
    this.actualizarValidadoresTarjeta('YAPE');
  }

  cerrarPago() {
    this.pedidoPagandoId.set(null);
  }

  private actualizarValidadoresTarjeta(metodo: string) {
    const esTarjeta = metodo === 'TARJETA';
    const { titular, numeroTarjeta, vencimiento, cvv } = this.formPago.controls;

    if (esTarjeta) {
      titular.setValidators([Validators.required, Validators.minLength(3), Validators.maxLength(100)]);
      numeroTarjeta.setValidators([Validators.required, Validators.pattern(/^\d{16}$/)]);
      vencimiento.setValidators([Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]);
      cvv.setValidators([Validators.required, Validators.pattern(/^\d{3,4}$/)]);
    } else {
      titular.clearValidators();
      numeroTarjeta.clearValidators();
      vencimiento.clearValidators();
      cvv.clearValidators();
    }

    titular.updateValueAndValidity();
    numeroTarjeta.updateValueAndValidity();
    vencimiento.updateValueAndValidity();
    cvv.updateValueAndValidity();
  }

  confirmarPago(pedidoId: number) {
    if (this.formPago.invalid) {
      this.formPago.markAllAsTouched();
      return;
    }

    const metodo = this.formPago.value.metodo!;
    this.cargandoPago.set(true);
    this.error.set('');
    this.mensaje.set('');

    this.pagoService.pagarPedido(pedidoId, metodo).subscribe({
      next: (pago) => {
        this.cargandoPago.set(false);
        this.pedidoPagandoId.set(null);
        this.mensaje.set(`Pago realizado correctamente (${pago.metodo} - Ref: ${pago.referencia})`);
        this.cargar();
      },
      error: err => {
        this.cargandoPago.set(false);
        this.error.set(err.error?.mensaje || 'No se pudo realizar el pago');
      }
    });
  }

  etiqueta(e: string): string {
    const m: Record<string, string> = {
      PENDIENTE: 'Pendiente de pago',
      PAGADO: 'Pagado',
      EN_PREPARACION: 'Preparando',
      EN_CAMINO: 'En camino',
      ENTREGADO: 'Entregado'
    };
    return m[e] ?? e;
  }

  indicePaso(e: string): number {
    return this.pasos.indexOf(e);
  }
}