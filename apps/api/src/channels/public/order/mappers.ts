import type { OrderDto, PublicOrder } from "@starter/types";

export function toPublicOrder(dto: OrderDto): PublicOrder {
    return dto;
}
