import type { OrderStatus, PaymentStatus } from "@starter/types";
import type { StatusBadgeProps } from "@/components/common/status-badge";

export const ORDER_STATUS_BADGE_CONFIG: Record<OrderStatus, StatusBadgeProps> = {
    pending: { label: "Pending", color: "yellow" },
    confirmed: { label: "Confirmed", color: "blue" },
    preparing: { label: "Preparing", color: "blue" },
    ready: { label: "Ready", color: "green" },
    on_the_way: { label: "On the way", color: "blue" },
    delivered: { label: "Delivered", color: "green" },
    cancelled: { label: "Cancelled", color: "red" },
};

export const PAYMENT_STATUS_BADGE_CONFIG: Record<PaymentStatus, StatusBadgeProps> = {
    pending: { label: "Pending", color: "yellow" },
    received: { label: "Received", color: "green" },
    failed: { label: "Failed", color: "red" },
    cancelled: { label: "Cancelled", color: "red" },
};

export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["preparing", "cancelled"],
    preparing: ["ready", "cancelled"],
    ready: ["on_the_way", "delivered", "cancelled"],
    on_the_way: ["delivered", "cancelled"],
    delivered: [],
    cancelled: [],
};

export const ORDER_STATUS_FILTERS: Array<{ key: OrderStatus | "all"; label: string }> = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "confirmed", label: "Confirmed" },
    { key: "preparing", label: "Preparing" },
    { key: "ready", label: "Ready" },
    { key: "on_the_way", label: "On The Way" },
    { key: "delivered", label: "Delivered" },
    { key: "cancelled", label: "Cancelled" },
];
