import type {
    AdminCheckoutSettings,
    AdminOrder,
    AdminPayment,
    CheckoutSettingsDto,
    OrderDto,
    PaymentDto
} from "@starter/types";

export function toAdminOrder(dto: OrderDto): AdminOrder {
    return dto;
}

export function toAdminPayment(dto: PaymentDto): AdminPayment {
    return dto;
}

export function toAdminCheckoutSettings(dto: CheckoutSettingsDto): AdminCheckoutSettings {
    return dto;
}
