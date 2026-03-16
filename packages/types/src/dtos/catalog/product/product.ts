import { LocationDto } from "@/dtos/location";
import { ManagedBy, PositionType } from "../../common";
import { CategoryDto } from "../category/category";
import { ModifierDto } from "../modifier";
import { CreatePriceDto, PriceDto, PricingDto, UpdatePriceDto } from "../price";
import { TagDto } from "../tag";

export type ProductStatus = "draft" | "published" | "proposed" | "rejected";

export interface ProductDto {
    id: string;
    product_definition_id: string;
    location_id: string;
    category_id: string;
    managed_by: ManagedBy;
    identity: string;

    title: string;
    description: string | null;
    image_url: string | null;

    status: ProductStatus;
    published_at: string | null;
    is_sellable: boolean;

    created_at: string;
    updated_at: string;
    deleted_at: string | null;

    // relations
    location?: LocationDto;
    category?: CategoryDto;
    variants?: ProductVariantDto[];
    modifiers?: ProductModifierDto[];
    tags?: ProductTagDto[]
}

export interface CreateProductDto {
    // product_definition_id: string;
    title: string;
    description: string | null;
    image_url: string | null;
    managed_by: ManagedBy;
    location_id: string;
    category_id: string;
    status?: ProductStatus;

    variant: CreateProductVariantDto
    extra_ids: string[]
    tag_ids: string[]
}

export interface CreateProductFromDefinitionDto {
    product_definition_id: string;
    location_id: string;
    status?: ProductStatus;
}

export interface UpdateProductDto {
    title?: string
    description?: string
    category_id?: string;
    status?: ProductStatus;
}

export interface ProductVariantDto {
    id: string;
    product_id: string;

    title: string; // from definition

    is_default: boolean;
    is_active: boolean;

    sku: string | null;

    created_at: string;
    updated_at: string;
    deleted_at: string | null;

    base_price_id: string;
    base_price: PriceDto
    pricing: PricingDto // todo: refine
}

export interface CreateProductVariantDto {
    product_id: string;
    managed_by: ManagedBy
    title: string;
    is_default?: boolean;
    is_active?: boolean;
    sku?: string | null;
    base_price: CreatePriceDto
}

export interface UpdateProductVariantDto {
    title?: string
    is_default?: boolean;
    is_active?: boolean;
    sku?: string | null;
    base_price: UpdatePriceDto
}

// ============================================================
// PRODUCT TAG
// ============================================================

export interface ProductTagDto extends TagDto {
    product_id: string;
    position: PositionType;
}

export interface UpdateProductTagDto {
    position?: PositionType;
}

// ============================================================
// PRODUCT MODIFIER
// ============================================================

export interface ProductModifierDto extends Omit<ModifierDto, "product_count"> {
    product_id: string;
    position: PositionType;
}

export interface UpdateProductModifierDto {
    position?: PositionType;
}
