import { GetParams, ListParams } from "../../common/request";

export type AdminOrderInclude = "*" | "items" | "history";

export interface AdminOrderListParams extends ListParams<AdminOrderInclude> {
    location_id?: string;
    status?: string;
    order_type?: "pickup" | "delivery";
    payment_status?: string;
    created_from?: string;
    created_to?: string;
}

export interface AdminOrderGetParams extends GetParams<AdminOrderInclude> { }
