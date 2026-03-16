import React, { createContext, useCallback, useContext } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/modules/auth";
import { useCart } from "@/modules/cart";
import { useLocation } from "@/modules/location";
import { createOrder, listOrders } from "../api/orders";
import { ORDER_KEYS } from "../hooks/keys";
import { Order, OrdersContextValue, PlaceOrderInput } from "../types";

const ORDERS_LIST_LIMIT = 50;

const OrdersContext = createContext<OrdersContextValue | null>(null);

function toErrorMessage(error: unknown, fallback: string): string {
    if (typeof error === "object" && error !== null && "message" in error && typeof (error as { message: unknown }).message === "string") {
        return (error as { message: string }).message;
    }
    if (error instanceof Error && error.message) return error.message;
    return fallback;
}

export function OrdersProvider({ children }: { children: React.ReactNode }) {
    const queryClient = useQueryClient();
    const { session } = useAuth();
    const { cart, clearCart } = useCart();
    const { location } = useLocation();

    const ordersQuery = useQuery({
        queryKey: ORDER_KEYS.list(location?.id),
        queryFn: async (): Promise<Order[]> => {
            const response = await listOrders(
                { limit: ORDERS_LIST_LIMIT, offset: 0, include: ["items"] },
                location?.id
            );
            if (response.error) throw response.error;
            return response.data.orders.filter((order) => order.location_id === location?.id);
        },
        enabled: Boolean(session) && Boolean(location?.id),
        refetchInterval: session ? 10000 : false,
    });

    const orders = ordersQuery.data ?? [];

    const activeOrder = orders.find((order) =>
        order.status !== "delivered" && order.status !== "cancelled"
    );

    const getOrder = useCallback((orderId: string): Order | undefined => {
        return orders.find((order) => order.id === orderId);
    }, [orders]);

    const refreshOrders = useCallback(async (): Promise<void> => {
        if (!session || !location?.id) return;
        await ordersQuery.refetch();
    }, [session, location?.id, ordersQuery]);

    const placeOrder = useCallback(async (input: PlaceOrderInput): Promise<Order> => {
        if (!location) {
            throw new Error("Bitte wählen Sie zuerst einen Standort aus.");
        }

        if (!session) {
            throw new Error("Sitzung nicht verfügbar. Bitte versuche es erneut.");
        }

        if (cart.items.length === 0) {
            throw new Error("Der Warenkorb ist leer.");
        }

        const response = await createOrder({
            location_id: location.id,
            order_type: input.order_type,
            customer_name: input.customer_name,
            customer_phone: input.customer_phone,
            delivery_address: input.delivery_address
                ? {
                    street: input.delivery_address.street,
                    city: input.delivery_address.city,
                    postal_code: input.delivery_address.zip,
                    country_code: location.country_code,
                    instructions: input.delivery_address.instructions ?? null,
                }
                : undefined,
            notes: input.notes,
            promo_code: cart.promo_code,
            items: cart.items.map((item) => ({
                product_id: item.product.id,
                product_variant_id: item.variant?.id,
                quantity: item.quantity,
                special_instructions: item.special_instructions,
                modifier_option_ids: item.selected_modifiers.map((modifier) => modifier.option.id),
            })),
        }, location.id);

        if (!response.ok) {
            throw new Error(response.error.message ?? "Bestellung konnte nicht erstellt werden.");
        }

        clearCart();

        await queryClient.invalidateQueries({
            queryKey: ORDER_KEYS.list(location.id),
        });

        return response.data.order;
    }, [location, session, cart.items, cart.promo_code, clearCart, queryClient]);

    const value: OrdersContextValue = {
        orders,
        activeOrder,
        isLoading: ordersQuery.isLoading,
        error: ordersQuery.isError ? toErrorMessage(ordersQuery.error, "Bestellungen konnten nicht geladen werden.") : null,
        getOrder,
        placeOrder,
        refreshOrders,
    };

    return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders(): OrdersContextValue {
    const context = useContext(OrdersContext);
    if (!context) {
        throw new Error("useOrders must be used within an OrdersProvider");
    }
    return context;
}
