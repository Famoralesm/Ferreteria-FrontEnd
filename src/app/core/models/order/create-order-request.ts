import { CreateOrderItemRequest } from './create-order-item-request';

export interface CreateOrderRequest {

    storeId: number;

    customerName: string;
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