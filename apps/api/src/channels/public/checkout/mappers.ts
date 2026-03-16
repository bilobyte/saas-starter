import type { CheckoutQuoteDto, PublicCheckoutQuote } from "@starter/types";

export function toPublicCheckoutQuote(dto: CheckoutQuoteDto): PublicCheckoutQuote {
    return dto;
}
