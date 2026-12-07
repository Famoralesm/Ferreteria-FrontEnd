export interface OrderSummary {

    id:number;

    orderNumber?: string;

    cliente:string;

    fecha:string;

    fechaDate?: Date;

    total:number;

    estado:string;
    
    statusChangedAt: string;

}