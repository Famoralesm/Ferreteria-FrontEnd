import { CreateOrderItemRequest } from './create-order-item-request';

export interface CreateOrderRequest {

    storeId: number;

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

    items: CreateOrderItemRequest[];

}