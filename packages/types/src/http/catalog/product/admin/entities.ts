import type { ProductDto, ProductModifierDto, ProductTagDto, ProductVariantDto } from "@/dtos/catalog/product/product";
import type { AdminModifier } from "../../modifier";
import { AdminCategory } from "../../category";

export interface AdminProduct extends Omit<ProductDto, "variants" | "modifiers" | "tags" | "category"> {
    category?: Omit<AdminCategory, "products">;
    variants?: AdminProductVariant[];
    modifiers?: AdminProductModifier[];
    tags?: AdminProductTag[];
}

export interface AdminProductVariant extends ProductVariantDto { }
export interface AdminProductTag extends ProductTagDto { }
export interface AdminProductModifier extends ProductModifierDto { }