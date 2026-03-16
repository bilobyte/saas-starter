import type {
    CreateProductDto,
    UpdateProductDto,
    CreateProductVariantDto,
    UpdateProductVariantDto,
    CreateProductFromDefinitionDto,
} from "@/dtos/catalog/product/product";

export interface ProductCreateInput extends CreateProductDto { }
export interface ProductUpdateInput extends UpdateProductDto { }

export interface ProductVariantCreateInput extends CreateProductVariantDto { }
export interface ProductVariantUpdateInput extends UpdateProductVariantDto { }

export interface CreateProductFromDefinitionInput extends CreateProductFromDefinitionDto { }