import { useQuery } from "@tanstack/react-query";
import type {
    AdminCustomer,
    AdminCustomerListParams,
    AdminCustomerListResponse,
} from "@starter/types";
import { listCustomers } from "../api";
import { CUSTOMER_KEYS } from "./keys";

export function useCustomers(params?: AdminCustomerListParams) {
    return useQuery({
        queryKey: CUSTOMER_KEYS.list(params),
        queryFn: async (): Promise<AdminCustomerListResponse> => {
            const { data, error } = await listCustomers(params);
            if (error) throw new Error(error.message);
            return data;
        },
    });
}

export function useCustomerRows(params?: AdminCustomerListParams) {
    const query = useCustomers(params);
    return {
        ...query,
        customers: (query.data?.customers ?? []) as AdminCustomer[],
    };
}
