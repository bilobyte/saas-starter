"use server";

import { makeApiRequest } from "@/lib/api-client";
import type {
    AdminCustomerListParams,
    AdminCustomerListResponse,
} from "@starter/types";

export async function listCustomers(params?: AdminCustomerListParams) {
    return makeApiRequest<AdminCustomerListResponse, string, unknown, AdminCustomerListParams>({
        method: "GET",
        path: "/admin/customers",
        params,
    });
}
