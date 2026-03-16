import { PaginatedResponse } from "../../common/response";
import { AdminPayment } from "./entities";

export interface AdminPaymentResponse {
    payment: AdminPayment;
}

export type AdminPaymentListResponse = PaginatedResponse<{
    payments: AdminPayment[];
}>;
