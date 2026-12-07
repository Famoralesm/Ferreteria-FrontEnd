import { OrderItem } from './order-item';
import { UserSummary } from '../user/user-summary';

export interface Order {

  id: number;

  orderNumber: string;

  customerName: string;

  customerRut?: string | null;

  customerBusinessName?: string | null;

  customerGiro?: string | null;

  customerEmail?: string | null;

  phone: string;

  address: string;

  city?: string | null;

  commune?: string | null;

  deliveryDate: string;

  paymentMethod: string;

  paymentStatus?: 'PENDING' | 'PAID' | 'REVERSED';

  paymentReceivedAt?: string | null;

  paymentReceivedBy?: UserSummary | null;

  paymentReversedAt?: string | null;

  paymentReversedBy?: UserSummary | null;

  paymentReversalReason?: string | null;

  rejectionReason?: string | null;

  rejectionProductsReturned?: boolean;

  rejectionMoneyReturned?: boolean;

  status: string;
  
  statusChangedAt: string;

  notes: string;

  totalAmount: number;

  updated_at: string;

  wazeLink: string;

  createdAt: string;

  createdBy: UserSummary;

  items: OrderItem[];

  storeId: number;
}