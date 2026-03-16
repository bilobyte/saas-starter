import { OrderStatus, OrderType } from "../order";

export interface FulfillmentStatusStepDto {
    status: OrderStatus;
    reached_at?: string | null;
}

export interface FulfillmentDto {
    order_id: string;
    order_type: OrderType;
    current_status: OrderStatus;
    steps: FulfillmentStatusStepDto[];
    estimated_ready_at?: string | null;
    estimated_delivery_at?: string | null;
    updated_at: string;
}

export interface UpdateFulfillmentStatusDto {
    status: OrderStatus;
    reason?: string;
}
