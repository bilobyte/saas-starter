import { ManagedBy } from "@/dtos/common";

export type PriceAdjustmentKind = "percent_off" | "amount_off" | "set_price";

export interface PriceAdjustmentDto {
    id: string;

    managed_by: ManagedBy;
    location_id: string | null;

    starts_at: string;
    ends_at: string | null;

    kind: PriceAdjustmentKind;
    /** 
     * - For amount_off: discount amount.
     * - For set_price: resulting fixed price.
     * - Null for percent_off.
     */
    amount: number | null;

    /** Basis points: 10000 = 100%. Null for amount_off/set_price. */
    percent_bps: number | null;

    priority: number;
    is_active: boolean;

    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

export interface CreatePriceAdjustmentDto {
    managed_by: ManagedBy;
    location_id: string | null;

    starts_at: string;
    ends_at: string | null;

    kind: PriceAdjustmentKind;
    amount: number | null;
    percent_bps: number | null;
}

export interface UpdatePriceAdjustmentDto {
    starts_at: string;
    ends_at: string | null;

    kind: PriceAdjustmentKind;
    amount: number | null;
    percent_bps: number | null;
}