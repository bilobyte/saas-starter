import { Scope } from "../common";
import { PositionType } from "../common";

export type BundlePriceMode = 'FIXED' | 'COMPUTED';

/**
 * Bundle DTO
 * Sellable combo (e.g., "Burger + Fries + Drink").
 * Follows the same organization/location scoping pattern as products and modifiers.
 */
export interface BundleDto {
    id: string;
    scope: Scope;
    location_id: string | null;
    name: string;
    description: string | null;
    image_url: string | null;
    price_mode: BundlePriceMode;
    price_amount: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    // Relations
    components: BundleComponentDto[];
}

export interface CreateBundleDto {
    name: string;
    scope: Scope;
    location_id?: string | null;
    description?: string | null;
    image_url?: string | null;
    price_mode?: BundlePriceMode;
    price_amount?: number | null;
    is_active?: boolean;
    components?: CreateBundleComponentDto[];
}

export interface UpdateBundleDto {
    name?: string;
    description?: string | null;
    image_url?: string | null;
    price_mode?: BundlePriceMode;
    price_amount?: number | null;
    is_active?: boolean;
    components?: UpsertBundleComponentDto[];
}

// ============================================================
// BUNDLE COMPONENT
// ============================================================

export interface BundleComponentDto {
    id: string;
    bundle_id: string;
    name: string;
    min_quantity: number;
    max_quantity: number;
    position: PositionType;
    created_at: string;
    updated_at: string;
    // Relations
    items: BundleComponentItemDto[];
}

export interface CreateBundleComponentDto {
    name: string;
    min_quantity?: number;
    max_quantity?: number;
    position?: PositionType;
    items?: CreateBundleComponentItemDto[];
}

export interface UpdateBundleComponentDto {
    name?: string;
    min_quantity?: number;
    max_quantity?: number;
    position?: PositionType;
    items?: UpsertBundleComponentItemDto[];
}

export interface UpsertBundleComponentDto extends UpdateBundleComponentDto {
    /** If provided, update existing; if not, create new */
    id?: string;
}

// ============================================================
// BUNDLE COMPONENT ITEM (product link)
// ============================================================

export interface BundleComponentItemDto {
    bundle_component_id: string;
    product_id: string;
    price_adjustment: number;
    is_default: boolean;
    created_at: string;
    updated_at: string;
    // Relations – lightweight product info for display
    product?: {
        id: string;
        title: string;
        image_url: string | null;
    };
}

export interface CreateBundleComponentItemDto {
    product_id: string;
    price_adjustment?: number;
    is_default?: boolean;
}

export interface UpdateBundleComponentItemDto {
    product_id?: string;
    price_adjustment?: number;
    is_default?: boolean;
}

export interface UpsertBundleComponentItemDto extends UpdateBundleComponentItemDto {
    /** Composite key: the product_id of the existing link, or new product to add */
    product_id: string;
}