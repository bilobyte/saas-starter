import { CreateOrderDto, OrderStatus, UpdateOrderDto } from "../../../dtos/order";

export interface AdminOrderCreateInput extends CreateOrderDto { }

export interface AdminOrderUpdateInput extends UpdateOrderDto { }

export interface AdminOrderStatusUpdateInput {
    status: OrderStatus;
    reason?: string;
}
