import { ManagedBy } from "@/dtos/common";

export interface PriceDto {
    id: string;
    amount: number;
    managed_by: ManagedBy; // is this needed?
    location_id?: string | null; // and this?
    created_at: string;
    updated_at: string;
}

export interface CreatePriceDto {
    amount: number;
    managed_by: ManagedBy;
    location_id?: string | null;
}

export interface UpdatePriceDto {
    amount?: number;
}

/** The calculated price */
export interface PricingDto {
    base_price: PriceDto
    price_with_tax: PriceDto
    effective: {
        price: PriceDto
        price_with_tax: PriceDto
    }
}