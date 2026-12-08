import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InvoiceService } from '../../../core/services/invoice.service';
import { OrderService } from '../../../core/services/order.service';
import { StoreService } from '../../../core/services/store.service';
import { NotificationService } from '../../../core/services/notification.service';
import { CommercialInvoice, CreateCommercialInvoiceRequest } from '../../../core/models/invoice/invoice';
import { OrderSummary } from '../../../core/models/order/order-summary';

type InvoiceLineDraft = { productName: string; quantity: number; unitName: string; unitPrice: number };

@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ButtonModule, InputTextModule, InputNumberModule, SelectModule, TableModule, TagModule, DialogModule],
  templateUrl: './invoice-list.html',
  styleUrl: './invoice-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InvoiceList implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly invoiceService = inject(InvoiceService);
  private readonly orderService = inject(OrderService);
  private readonly storeService = inject(StoreService);
  private readonly notifications = inject(NotificationService);
  private readonly cdr = inject(ChangeDetectorRef);

  invoices: CommercialInvoice[] = [];
  orders: OrderSummary[] = [];
  lines: InvoiceLineDraft[] = [];
  loading = false;
  saving = false;
  loadingOrders = false;
  selectedOrderId: number | null = null;
  orderSearchTerm = '';
  selectedInvoice: CommercialInvoice | null = null;
  detailVisible = false;
  showManualForm = false;
  readonly form = this.fb.group({
    customerName: ['', [Validators.required, Validators.maxLength(200)]],
    customerRut: [''],
    customerBusinessName: [''],
    customerGiro: [''],
    customerAddress: [''],
    customerCity: [''],
    customerCommune: [''],
    customerEmail: ['', Validators.email],
    customerPhone: [''],
    notes: ['']
  });

  lineName = '';
  lineQuantity = 1;
  lineUnitName = '';
  lineUnitPrice: number | null = null;

  ngOnInit(): void {
    this.loadInvoices();
    this.loadOrders();
  }

  get storeId(): number | null {
    return this.storeService.selectedStoreId;
  }

  get filteredOrders(): OrderSummary[] {
    const term = this.normalizeSearch(this.orderSearchTerm);
    const matching = !term ? this.orders : this.orders.filter(order =>
      [order.orderNumber, order.cliente]
        .some(value => this.normalizeSearch(String(value ?? '')).includes(term))
    );
    if (this.selectedOrderId === null || matching.some(order => order.id === this.selectedOrderId)) {
      return matching;
    }
    const selected = this.orders.find(order => order.id === this.selectedOrderId);
    return selected ? [selected, ...matching] : matching;
  }

  private normalizeSearch(value: string): string {
    return value.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().trim();
  }

  get draftTotal(): number {
    return this.lines.reduce((total, line) => total + line.quantity * line.unitPrice, 0);
  }

  loadInvoices(): void {
    this.loading = true;
    this.invoiceService.findAll(this.storeId ?? undefined).subscribe({
      next: invoices => { this.invoices = invoices ?? []; this.loading = false; this.cdr.markForCheck(); },
      error: error => {
        console.error('Error cargando registros de facturas:', error);
        this.loading = false;
        this.notifications.error('No fue posible cargar el historial de facturas.');
        this.cdr.markForCheck();
      }
    });
  }

  loadOrders(): void {
    if (this.storeId === null) return;
    this.loadingOrders = true;
    const storeId = this.storeId;
    if (storeId === null) return;
    this.orderService.findAll(storeId).subscribe({
      next: orders => { this.orders = (orders ?? []).filter(order => !['CANCELED', 'REJECTED'].includes(order.estado)); this.loadingOrders = false; this.cdr.markForCheck(); },
      error: error => {
        console.error('Error cargando pedidos para facturación:', error);
        this.loadingOrders = false;
        this.notifications.error('No fue posible cargar los pedidos de la sucursal.');
        this.cdr.markForCheck();
      }
    });
  }

  addLine(): void {
    const name = this.lineName.trim();
    if (!name || this.lineQuantity <= 0 || this.lineUnitPrice === null || this.lineUnitPrice < 0) {
      this.notifications.warning('Ingresa descripción, cantidad y precio unitario válidos.');
      return;
    }
    this.lines = [...this.lines, {
      productName: name,
      quantity: this.lineQuantity,
      unitName: this.lineUnitName.trim(),
      unitPrice: this.lineUnitPrice
    }];
    this.lineName = '';
    this.lineQuantity = 1;
    this.lineUnitName = '';
    this.lineUnitPrice = null;
  }

  removeLine(index: number): void {
    this.lines = this.lines.filter((_, current) => current !== index);
  }

  createManual(): void {
    if (this.saving) return;
    this.form.markAllAsTouched();
    if (this.form.invalid || this.lines.length === 0) {
      if (this.lines.length === 0) this.notifications.warning('Agrega al menos un detalle a la factura.');
      return;
    }
    const storeId = this.storeId;
    if (storeId === null) {
      this.notifications.warning('Selecciona una sucursal antes de registrar la factura.');
      return;
    }
    const value = this.form.getRawValue();
    const request: CreateCommercialInvoiceRequest = {
      storeId,
      customerName: String(value.customerName ?? '').trim(),
      customerRut: value.customerRut?.trim() || null,
      customerBusinessName: value.customerBusinessName?.trim() || null,
      customerGiro: value.customerGiro?.trim() || null,
      customerAddress: value.customerAddress?.trim() || null,
      customerCity: value.customerCity?.trim() || null,
      customerCommune: value.customerCommune?.trim() || null,
      customerEmail: value.customerEmail?.trim() || null,
      customerPhone: value.customerPhone?.trim() || null,
      notes: value.notes?.trim() || null,
      items: this.lines.map(line => ({ ...line }))
    };
    this.saving = true;
    this.invoiceService.create(request).subscribe({
      next: invoice => {
        this.saving = false;
        this.showManualForm = false;
        this.form.reset();
        this.lines = [];
        this.notifications.success(`Registro ${invoice.internalNumber} creado correctamente.`);
        this.loadInvoices();
        this.cdr.markForCheck();
      },
      error: error => {
        console.error('Error creando factura comercial:', error);
        this.saving = false;
        this.notifications.error(error?.error?.detail ?? error?.error?.message ?? 'No fue posible registrar la factura.');
        this.cdr.markForCheck();
      }
    });
  }

  createFromOrder(): void {
    const orderId = this.selectedOrderId;
    if (orderId === null || this.saving) return;
    this.saving = true;
    this.invoiceService.createFromOrder(orderId).subscribe({
      next: invoice => {
        this.saving = false;
        this.selectedOrderId = null;
        this.notifications.success(`Registro ${invoice.internalNumber} creado desde el pedido ${invoice.sourceOrderNumber}.`);
        this.loadInvoices();
        this.cdr.markForCheck();
      },
      error: error => {
        console.error('Error generando factura desde pedido:', error);
        this.saving = false;
        this.notifications.error(error?.error?.detail ?? error?.error?.message ?? 'No fue posible generar la factura desde el pedido.');
        this.cdr.markForCheck();
      }
    });
  }

  viewInvoice(invoice: CommercialInvoice): void {
    this.selectedInvoice = invoice;
    this.detailVisible = true;
  }

  cancelInvoice(invoice: CommercialInvoice): void {
    if (invoice.status === 'CANCELED' || invoice.taxStatus !== 'NOT_SENT') return;
    if (!window.confirm(`¿Anular el registro comercial ${invoice.internalNumber}? Esta acción quedará en el historial.`)) return;
    this.invoiceService.cancel(invoice.id).subscribe({
      next: () => {
        this.notifications.success('Registro comercial anulado.');
        this.loadInvoices();
        this.cdr.markForCheck();
      },
      error: error => { this.notifications.error(error?.error?.detail ?? error?.error?.message ?? 'No fue posible anular el registro.'); this.cdr.markForCheck(); }
    });
  }

  statusLabel(status: CommercialInvoice['status']): string {
    return status === 'REGISTERED' ? 'Registrada' : 'Anulada';
  }

  taxStatusLabel(status: CommercialInvoice['taxStatus']): string {
    const labels: Record<CommercialInvoice['taxStatus'], string> = {
      NOT_SENT: 'No enviada al DTE',
      PENDING: 'En proceso DTE',
      ACCEPTED: 'Aceptada por SII',
      REJECTED: 'Rechazada por SII'
    };
    return labels[status];
  }

  trackInvoice(_index: number, invoice: CommercialInvoice): number {
    return invoice.id;
  }
}
