import { PublicOrder, OrderStatus as ApiOrderStatus, OrderType as ApiOrderType } from "@starter/types";

export type OrderStatus = ApiOrderStatus;
export type OrderType = ApiOrderType;
export type Order = PublicOrder;
export type OrderItem = NonNullable<PublicOrder["items"]>[number];

export interface OrderStatusInfo {
    label: string;
    description: string;
    icon: string;
    color: string;
}

export const ORDER_STATUSES: Record<OrderStatus, OrderStatusInfo> = {
    pending: {
        label: "Warten auf Bestätigung",
        description: "Ihre Bestellung wird bearbeitet",
        icon: "time-outline",
        color: "#F59E0B",
    },
    confirmed: {
        label: "Bestätigt",
        description: "Das Restaurant hat Ihre Bestellung angenommen",
        icon: "checkmark-circle-outline",
        color: "#10B981",
    },
    preparing: {
        label: "In Zubereitung",
        description: "Ihr Essen wird zubereitet",
        icon: "restaurant-outline",
        color: "#3B82F6",
    },
    ready: {
        label: "Fertig",
        description: "Ihre Bestellung ist bereit zur Abholung",
        icon: "bag-check-outline",
        color: "#8B5CF6",
    },
    on_the_way: {
        label: "Unterwegs",
        description: "Ihr Fahrer ist auf dem Weg zu Ihnen",
        icon: "bicycle-outline",
        color: "#EC4899",
    },
    delivered: {
        label: "Geliefert",
        description: "Guten Appetit!",
        icon: "checkmark-done-outline",
        color: "#10B981",
    },
    cancelled: {
        label: "Storniert",
        description: "Diese Bestellung wurde storniert",
        icon: "close-circle-outline",
        color: "#EF4444",
    },
};

export interface DeliveryAddressInput {
    street: string;
    city: string;
    zip: string;
    instructions?: string;
}

export interface PlaceOrderInput {
    order_type: OrderType;
    customer_name: string;
    customer_phone: string;
    delivery_address?: DeliveryAddressInput;
    notes?: string;
}

export interface OrdersContextValue {
    orders: Order[];
    activeOrder: Order | undefined;
    isLoading: boolean;
    error: string | null;
    getOrder: (id: string) => Order | undefined;
    placeOrder: (input: PlaceOrderInput) => Promise<Order>;
    refreshOrders: () => Promise<void>;
}
