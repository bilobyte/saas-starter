import { PaginatedResponse } from "../../common/response";
import { AdminCustomer } from "./entities";

export type AdminCustomerListResponse = PaginatedResponse<{
    customers: AdminCustomer[];
}>;
