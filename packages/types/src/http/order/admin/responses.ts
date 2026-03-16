import { PaginatedResponse } from "../../common/response";
import { AdminOrder } from "./entities";
import { OrderStatusHistoryDto } from "../../../dtos/order";

export interface AdminOrderResponse {
    order: AdminOrder;
}

export type AdminOrderListResponse = PaginatedResponse<{
    orders: AdminOrder[];
}>;

export interface AdminOrderHistoryResponse {
    history: OrderStatusHistoryDto[];
}
