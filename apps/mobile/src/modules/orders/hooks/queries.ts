import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/modules/auth";
import { useLocation } from "@/modules/location";
import { getOrder, listOrderHistory } from "../api/orders";
import { ORDER_KEYS } from "./keys";

export function useOrder(orderId?: string) {
    const { session } = useAuth();
    const { location } = useLocation();

    return useQuery({
        queryKey: ORDER_KEYS.detail(orderId ?? "", location?.id),
        queryFn: async () => {
            if (!orderId) return undefined;
            const response = await getOrder(orderId, location?.id);
            if (response.error) throw response.error;
            if (response.data.order.location_id !== location?.id) {
                throw new Error("Bestellung gehört nicht zum ausgewählten Standort.");
            }
            return response.data.order;
        },
        enabled: Boolean(session) && Boolean(location?.id) && Boolean(orderId),
        refetchInterval: 10000,
    });
}

export function useOrderHistory(orderId?: string) {
    const { session } = useAuth();
    const { location } = useLocation();

    return useQuery({
        queryKey: ORDER_KEYS.history(orderId ?? "", location?.id),
        queryFn: async () => {
            if (!orderId) return [];
            const orderResponse = await getOrder(orderId, location?.id);
            if (orderResponse.error) throw orderResponse.error;
            if (orderResponse.data.order.location_id !== location?.id) {
                throw new Error("Bestellung gehört nicht zum ausgewählten Standort.");
            }
            const response = await listOrderHistory(orderId, location?.id);
            if (!response.ok) throw response.error;
            return response.data.history;
        },
        enabled: Boolean(session) && Boolean(location?.id) && Boolean(orderId),
        refetchInterval: 10000,
    });
}
