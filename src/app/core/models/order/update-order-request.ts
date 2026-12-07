import { CreateOrderItemRequest } from './create-order-item-request';
export interface UpdateOrderRequest {

    customerName: string;

    customerRut?: string | null;

    customerBusinessName?: string | null;

    customerGiro?: string | null;

    customerEmail?: string | null;

    phone: string;

    address: string;

    city: string;

    commune: string;

    unknownCustomer: boolean;

    deliveryDate: string;

    paymentMethod: string;

    notes: string;

    status?: string;

    rejectionReason?: string;

    productsReturned?: boolean;

    moneyReturned?: boolean;
    
    items: CreateOrderItemRequest[];

    latitude?: number;
    
    longitude?: number;

  


}