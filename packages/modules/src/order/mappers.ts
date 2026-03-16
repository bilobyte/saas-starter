import type {
    CheckoutSettingsDto,
    FulfillmentDto,
    FulfillmentStatusStepDto,
    OrderDeliveryAddressDto,
    OrderDto,
    OrderItemDto,
    OrderItemModifierDto,
    OrderStatus,
    OrderStatusHistoryDto,
    PaymentDto,
} from "@starter/types";
import type {
    CheckoutSettingsRow,
    FulfillmentRow,
    OrderStatusHistoryRow,
    PaymentRow
} from "@starter/database";
import type { OrderAggregate, OrderAggregateItem } from "./repositories/order.repo";

function toIso(date?: Date | null): string | null {
    if (!date) return null;
    return date.toISOString();
}

function toRequiredIso(date: Date): string {
    return date.toISOString();
}

function toDeliveryAddress(order: OrderAggregate["order"]): OrderDeliveryAddressDto | null {
    if (!order.delivery_street || !order.delivery_city || !order.delivery_postal_code || !order.delivery_country_code) {
        return null;
    }

    return {
        street: order.delivery_street,
        city: order.delivery_city,
        postal_code: order.delivery_postal_code,
        country_code: order.delivery_country_code,
        instructions: order.delivery_instructions,
    };
}

export function toOrderItemModifierDto(row: OrderAggregateItem["modifiers"][number]): OrderItemModifierDto {
    return {
        modifier_group_id: row.modifier_group_id ?? "",
        modifier_group_name: row.modifier_group_name,
        modifier_option_id: row.modifier_option_id ?? "",
        modifier_option_name: row.modifier_option_name,
        price_delta: row.price_delta,
    };
}

export function toOrderItemDto(entry: OrderAggregateItem): OrderItemDto {
    const { item, modifiers } = entry;

    return {
        id: item.id,
        order_id: item.order_id,
        product_id: item.product_id ?? "",
        product_variant_id: item.product_variant_id,
        product_title: item.product_title,
        variant_title: item.variant_title,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.total_price,
        special_instructions: item.special_instructions,
        modifiers: modifiers.map(toOrderItemModifierDto),
        created_at: toRequiredIso(item.created_at),
        updated_at: toRequiredIso(item.updated_at),
    };
}

export function toOrderStatusHistoryDto(row: OrderStatusHistoryRow): OrderStatusHistoryDto {
    return {
        id: row.id,
        order_id: row.order_id,
        from_status: row.from_status,
        to_status: row.to_status,
        changed_by_user_id: row.changed_by_user_id,
        reason: row.reason,
        created_at: toRequiredIso(row.created_at),
    };
}

export function toOrderDto(aggregate: OrderAggregate): OrderDto {
    const { order, items } = aggregate;

    return {
        id: order.id,
        order_number: order.order_number,
        location_id: order.location_id,
        customer_id: order.customer_id,
        status: order.status,
        order_type: order.order_type,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        delivery_address: toDeliveryAddress(order),
        subtotal: order.subtotal,
        delivery_fee: order.delivery_fee,
        discount_amount: order.discount_amount,
        tax_amount: order.tax_amount,
        total: order.total,
        payment_status: order.payment_status,
        notes: order.notes,
        items: items.map(toOrderItemDto),
        created_at: toRequiredIso(order.created_at),
        updated_at: toRequiredIso(order.updated_at),
    };
}

export function toPaymentDto(row: PaymentRow): PaymentDto {
    return {
        id: row.id,
        order_id: row.order_id,
        method: row.method,
        status: row.status,
        amount: row.amount,
        currency_code: row.currency_code,
        received_by_user_id: row.received_by_user_id,
        received_at: toIso(row.received_at),
        failure_reason: row.failure_reason,
        created_at: toRequiredIso(row.created_at),
        updated_at: toRequiredIso(row.updated_at),
    };
}

export function toCheckoutSettingsDto(row: CheckoutSettingsRow): CheckoutSettingsDto {
    return {
        location_id: row.location_id,
        currency_code: row.currency_code,
        tax_rate_bps: row.tax_rate_bps,
        service_fee: row.service_fee,
        delivery_base_fee: row.delivery_base_fee,
        delivery_free_threshold: row.delivery_free_threshold,
        min_order_amount: row.min_order_amount,
        is_delivery_enabled: row.is_delivery_enabled,
        is_pickup_enabled: row.is_pickup_enabled,
        created_at: toRequiredIso(row.created_at),
        updated_at: toRequiredIso(row.updated_at),
    };
}

function toFulfillmentSteps(history: OrderStatusHistoryRow[]): FulfillmentStatusStepDto[] {
    const seen = new Set<OrderStatus>();
    const steps: FulfillmentStatusStepDto[] = [];

    const sorted = [...history].sort((a, b) => a.created_at.getTime() - b.created_at.getTime());

    for (const row of sorted) {
        if (seen.has(row.to_status)) continue;

        steps.push({
            status: row.to_status,
            reached_at: row.created_at.toISOString(),
        });
        seen.add(row.to_status);
    }

    return steps;
}

export function toFulfillmentDto(
    row: FulfillmentRow,
    statusHistory: OrderStatusHistoryRow[]
): FulfillmentDto {
    return {
        order_id: row.order_id,
        order_type: row.order_type,
        current_status: row.current_status,
        steps: toFulfillmentSteps(statusHistory),
        estimated_ready_at: toIso(row.estimated_ready_at),
        estimated_delivery_at: toIso(row.estimated_delivery_at),
        updated_at: toRequiredIso(row.updated_at),
    };
}
