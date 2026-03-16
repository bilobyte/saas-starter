import type { ProductDefinitionDto, ProductVariantDefinitionDto } from "@/dtos/catalog/product/product-definition";
import type { AdminLocation } from "@/http/location";

export interface AdminProductDefinition extends ProductDefinitionDto {
    owner_location?: Omit<AdminLocation, "can_manage">;
}

export interface AdminProductVariantDefinition extends ProductVariantDefinitionDto { }
