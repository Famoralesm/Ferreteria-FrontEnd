import { CreateOrderItemRequest } from './create-order-item-request';
export interface UpdateOrderRequest {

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

    latitude?: number;
    
    longitude?: number;

  


}