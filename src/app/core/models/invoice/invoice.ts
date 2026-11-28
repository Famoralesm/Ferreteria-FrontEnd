export interface InvoiceItem {
  id: number;
  productId: number | null;
  productName: string;
  quantity: number;
  unitName: string | null;
  unitPrice: number;
  lineTotal: number;
}

export interface CommercialInvoice {
  id: number;
  internalNumber: string;
  storeId: number;
  storeName: string;
  sourceOrderId: number | null;
  sourceOrderNumber: string | null;
  customerName: string;
  customerRut: string | null;
  customerBusinessName: string | null;
  customerGiro: string | null;
  customerAddress: string | null;
  customerCity: string | null;
  customerCommune: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  subtotal: number;
  totalAmount: number;
  status: 'REGISTERED' | 'CANCELED';
  taxStatus: 'NOT_SENT' | 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdByName: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string | null;
  canceledAt: string | null;
  items: InvoiceItem[];
}

export interface CreateCommercialInvoiceRequest {
  storeId: number;
  customerName: string;
  customerRut?: string | null;
  customerBusinessName?: string | null;
  customerGiro?: string | null;
  customerAddress?: string | null;
  customerCity?: string | null;
  customerCommune?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  notes?: string | null;
  items: Array<{
    productId?: number | null;
    productName: string;
    quantity: number;
    unitName?: string | null;
    unitPrice: number;
  }>;
}
