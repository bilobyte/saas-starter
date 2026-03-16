import { ManagedBy, PositionType } from "../../common";
import { TagDto } from "../tag";
import { ModifierDefinitionDto } from "../modifier/modifier-definition";
import { CategoryDefinitionDto } from "../category";
import { CreatePriceDto, PriceDto, UpdatePriceDto } from "../price";

export interface ProductDefinitionDto {
    id: string;
    identity: string;
    managed_by: ManagedBy;
    owner_location_id: string | null;
    category_definition_id: string;
    
    title: string;
    description: string | null;
    image_url: string | null;

    created_at: string;
    updated_at: string;
    deleted_at: string | null;

    // relations
    category_definition?: CategoryDefinitionDto;
    variant_definitions?: ProductVariantDefinitionDto[];
    modifier_definitions?: ProductDefinitionModifierDto[];
    tags?: ProductDefinitionTagDto[];
}

export interface CreateProductDefinitionDto {
    managed_by: ManagedBy;
    owner_location_id?: string | null;
    category_definition_id: string;
    identity?: string;
    title: string;
    description?: string | null;
    image_url?: string | null;
}

export interface UpdateProductDefinitionDto {
    category_definition_id?: string;
    title?: string;
    description?: string | null;
    image_url?: string | null;
}

export interface ProductVariantDefinitionDto {
    id: string;
    product_definition_id: string;

    title: string;

    is_default: boolean;
    price_id: string;
    is_active: boolean;

    created_at: string;
    updated_at: string;
    deleted_at: string | null;

    // relations
    price: PriceDto
}

export interface CreateProductVariantDefinitionDto {
    product_definition_id?: string;
    title: string;
    is_default?: boolean;
    is_active?: boolean;
    price: CreatePriceDto
}

export interface UpdateProductVariantDefinitionDto {
    title?: string;
    is_default?: boolean;
    price_id?: string;
    price?: UpdatePriceDto;
    is_active?: boolean;
}

export interface ProductDefinitionTagDto extends TagDto {
    product_definition_id: string;
    position: PositionType;
}

export interface ProductDefinitionModifierDto extends ModifierDefinitionDto {
    product_definition_id: string;
    position: PositionType;
}
