import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BehaviorSubject, combineLatest, Observable, of } from 'rxjs';
import { catchError, filter, map, shareReplay, switchMap } from 'rxjs/operators';
import { StoreService } from '../../../../core/services/store.service';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { OrderTable } from '../../components/order-table/order-table';
import { OrderToolbar } from '../../components/order-toolbar/order-toolbar';
import { OrderService } from '../../../../core/services/order.service';
import { OrderSummary } from '../../../../core/models/order/order-summary';
import { buildOrderReceiptHtml } from '../../utils/order-receipt';

interface StatusThreshold {
  yellow: number;
  orange: number;
  red: number;
}

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, DatePickerModule, OrderToolbar, OrderTable],
  templateUrl: './order-list.html',
  styleUrl: './order-list.scss',
})
export class OrderList {
  private readonly searchTerm$ = new BehaviorSubject<string>('');
  private readonly selectedDate$ = new BehaviorSubject<Date | null>(null);
  selectedDate: Date | null = null;
  readonly filteredOrders$: Observable<OrderSummary[]>;

  private readonly statusThresholds: Record<string, StatusThreshold> = {
    CREATED: { yellow: 24 * 60 * 60 * 1000, orange: 36 * 60 * 60 * 1000, red: 48 * 60 * 60 * 1000 },
    PREPARING: { yellow: 60 * 60 * 1000, orange: 90 * 60 * 1000, red: 120 * 60 * 1000 },
    IN_ROUTE: { yellow: 3 * 60 * 60 * 1000, orange: 4 * 60 * 60 * 1000, red: 5 * 60 * 60 * 1000 }
  };

  constructor(
    private orderService: OrderService,
    private router: Router,
    private storeService: StoreService
  ) {
    const orders$ = this.storeService.selectedStore$.pipe(
      filter(store => store !== null),
      switchMap(store => this.orderService.findAll(store.id).pipe(
        map(data => this.sortByUrgency(data.map(order => ({ ...order, fechaDate: new Date(order.fecha) })))),
        catchError(err => {
          console.error('Error cargando pedidos:', err);
          return of([] as OrderSummary[]);
        })
      )),
      shareReplay({ bufferSize: 1, refCount: true })
    );

    this.filteredOrders$ = combineLatest([orders$, this.searchTerm$, this.selectedDate$]).pipe(
      map(([orders, term, date]) => this.filterOrders(orders, term, date)),
      shareReplay({ bufferSize: 1, refCount: true })
    );
  }

  onSearchChange(term: string): void { this.searchTerm$.next(term); }

  onDateChange(date: Date | null): void { this.selectedDate = date; this.selectedDate$.next(date); }

  private filterOrders(orders: OrderSummary[], searchTerm: string, selectedDate: Date | null): OrderSummary[] {
    const normalize = (value: string): string =>
      value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const term = normalize(searchTerm);
    const filteredByTerm = !term ? [...orders] : orders.filter(order => {
      const date = new Date(order.fecha);
      const formattedDate = Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('es-CL');
      return [order.orderNumber, order.id, order.cliente, order.fecha, formattedDate, order.total, order.estado]
        .some(value => normalize(String(value ?? '')).includes(term));
    });
    if (!selectedDate) return filteredByTerm;
    const selectedDay = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate()).getTime();
    return filteredByTerm.filter(order => {
      const orderDate = new Date(order.fecha);
      if (Number.isNaN(orderDate.getTime())) return false;
      return new Date(orderDate.getFullYear(), orderDate.getMonth(), orderDate.getDate()).getTime() === selectedDay;
    });
  }

  private getElapsedMs(order: OrderSummary): number {
    const timestamp = Date.parse(order.statusChangedAt ?? '');
    if (!Number.isFinite(timestamp)) return 0;
    return Math.max(0, Date.now() - timestamp);
  }

  private getUrgencyLevel(order: OrderSummary): number {
    const status = order.estado?.toUpperCase();
    if (status === 'DELIVERED' || status === 'CANCELED' || status === 'REJECTED') return -1;
    const threshold = this.statusThresholds[status];
    if (!threshold) return 0;
    const elapsed = this.getElapsedMs(order);
    if (elapsed >= threshold.red) return 3;
    if (elapsed >= threshold.orange) return 2;
    if (elapsed >= threshold.yellow) return 1;
    return 0;
  }

  private sortByUrgency(orders: OrderSummary[]): OrderSummary[] {
    return [...orders].sort((a, b) => {
      const urgencyDifference = this.getUrgencyLevel(b) - this.getUrgencyLevel(a);
      return urgencyDifference !== 0 ? urgencyDifference : this.getElapsedMs(b) - this.getElapsedMs(a);
    });
  }

  edit(id: number): void {
    this.router.navigate(['/orders/edit', id]);
  }

  view(id: number): void {
    this.router.navigate(['/orders', id]);
  }

  newOrder(): void {
    this.router.navigate(['/orders/new']);
  }

  print(id: number): void {
    // Abrimos la ventana durante el clic para evitar que el navegador bloquee el popup.
    const printWindow = window.open('', '_blank', 'width=460,height=800');
    if (!printWindow) {
      alert('El navegador bloqueó la ventana de impresión. Permite las ventanas emergentes para este sitio.');
      return;
    }

    printWindow.document.write('<!doctype html><html><head><title>Preparando boleta...</title></head><body><p>Preparando boleta...</p></body></html>');
    printWindow.document.close();

    this.orderService.findById(id).subscribe({
      next: order => {
        printWindow.document.open();
        printWindow.document.write(buildOrderReceiptHtml(order));
        printWindow.document.close();
        printWindow.focus();
        window.setTimeout(() => printWindow.print(), 300);
      },
      error: error => {
        console.error('No fue posible cargar el pedido para imprimir:', error);
        printWindow.close();
        alert('No fue posible obtener los datos del pedido para imprimir.');
      }
    });
  }


}