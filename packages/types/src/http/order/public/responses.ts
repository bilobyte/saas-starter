import { PaginatedResponse } from "../../common/response";
import { PublicOrder } from "./entities";
import { OrderStatusHistoryDto } from "../../../dtos/order";

export interface PublicOrderResponse {
    order: PublicOrder;
}

export type PublicOrderListResponse = PaginatedResponse<{
    orders: PublicOrder[];
}>;

export interface PublicOrderHistoryResponse {
    history: OrderStatusHistoryDto[];
}
