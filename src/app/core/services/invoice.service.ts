import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { CommercialInvoice, CreateCommercialInvoiceRequest } from '../models/invoice/invoice';

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/invoices`;

  findAll(storeId?: number) {
    let params = new HttpParams();
    if (storeId !== undefined) params = params.set('storeId', storeId);
    return this.http.get<CommercialInvoice[]>(this.apiUrl, { params });
  }

  findById(id: number) {
    return this.http.get<CommercialInvoice>(`${this.apiUrl}/${id}`);
  }

  create(request: CreateCommercialInvoiceRequest) {
    return this.http.post<CommercialInvoice>(this.apiUrl, request);
  }

  createFromOrder(orderId: number) {
    return this.http.post<CommercialInvoice>(`${this.apiUrl}/from-order/${orderId}`, {});
  }

  cancel(id: number) {
    return this.http.post<CommercialInvoice>(`${this.apiUrl}/${id}/cancel`, {});
  }
}
