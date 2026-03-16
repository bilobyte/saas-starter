import { CreateOrderItemDto, OrderDeliveryAddressDto, OrderType } from "../order";

export interface CheckoutItemDto extends CreateOrderItemDto { }

export interface CheckoutTotalsDto {
    subtotal: number;
    delivery_fee: number;
    discount_amount: number;
    tax_amount: number;
    total: number;
}

export interface CheckoutValidationErrorDto {
    code: string;
    message: string;
    field?: string;
}

export interface CheckoutQuoteDto {
    location_id: string;
    order_type: OrderType;
    totals: CheckoutTotalsDto;
    errors: CheckoutValidationErrorDto[];
}

export interface CheckoutQuoteRequestDto {
    location_id: string;
    order_type: OrderType;
    items: CheckoutItemDto[];
    promo_code?: string;
    delivery_address?: OrderDeliveryAddressDto;
}

export interface PlaceOrderRequestDto extends CheckoutQuoteRequestDto {
    customer_name: string;
    customer_phone: string;
    notes?: string;
}

export interface CheckoutSettingsDto {
    location_id: string;
    currency_code: string;
    tax_rate_bps: number;
    service_fee: number;
    delivery_base_fee: number;
    delivery_free_threshold: number;
    min_order_amount: number;
    is_delivery_enabled: boolean;
    is_pickup_enabled: boolean;
    created_at: string;
    updated_at: string;
}

export interface UpdateCheckoutSettingsDto {
    currency_code?: string;
    tax_rate_bps?: number;
    service_fee?: number;
    delivery_base_fee?: number;
    delivery_free_threshold?: number;
    min_order_amount?: number;
    is_delivery_enabled?: boolean;
    is_pickup_enabled?: boolean;
}
