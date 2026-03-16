export type OrderType = "pickup" | "delivery";

export type OrderStatus =
    | "pending"
    | "confirmed"
    | "preparing"
    | "ready"
    | "on_the_way"
    | "delivered"
    | "cancelled";

export interface OrderDeliveryAddressDto {
    street: string;
    city: string;
    postal_code: string;
    country_code: string;
    instructions?: string | null;
}

export interface OrderItemModifierDto {
    modifier_group_id: string;
    modifier_group_name: string;
    modifier_option_id: string;
    modifier_option_name: string;
    price_delta: number;
}

export interface OrderItemDto {
    id: string;
    order_id: string;
    product_id: string;
    product_variant_id?: string | null;
    product_title: string;
    variant_title?: string | null;
    quantity: number;
    unit_price: number;
    total_price: number;
    special_instructions?: string | null;
    modifiers?: OrderItemModifierDto[];
    created_at: string;
    updated_at: string;
}

export interface OrderDto {
    id: string;
    order_number: string;
    location_id: string;
    customer_id?: string | null;
    status: OrderStatus;
    order_type: OrderType;
    customer_name: string;
    customer_phone: string;
    delivery_address?: OrderDeliveryAddressDto | null;
    subtotal: number;
    delivery_fee: number;
    discount_amount: number;
    tax_amount: number;
    total: number;
    payment_status: string;
    notes?: string | null;
    items?: OrderItemDto[];
    created_at: string;
    updated_at: string;
}

export interface OrderStatusHistoryDto {
    id: string;
    order_id: string;
    from_status?: OrderStatus | null;
    to_status: OrderStatus;
    changed_by_user_id?: string | null;
    reason?: string | null;
    created_at: string;
}

export interface CreateOrderItemDto {
    product_id: string;
    product_variant_id?: string | null;
    quantity: number;
    special_instructions?: string | null;
    modifier_option_ids?: string[];
}

export interface CreateOrderDto {
    location_id: string;
    order_type: OrderType;
    customer_name: string;
    customer_phone: string;
    delivery_address?: OrderDeliveryAddressDto;
    notes?: string;
    promo_code?: string;
    items: CreateOrderItemDto[];
}

export interface UpdateOrderDto {
    status?: OrderStatus;
    notes?: string | null;
}
