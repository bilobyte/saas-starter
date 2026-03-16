import { GetParams, ListParams } from "../../common/request";

export type AdminPaymentInclude = "*";

export interface AdminPaymentListParams extends ListParams<AdminPaymentInclude> {
    order_id?: string;
    status?: "pending" | "received" | "failed" | "cancelled";
}

export interface AdminPaymentGetParams extends GetParams<AdminPaymentInclude> { }
