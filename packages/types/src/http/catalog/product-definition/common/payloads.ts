import { CreateProductDefinitionDto, CreateProductVariantDefinitionDto, UpdateProductDefinitionDto, UpdateProductVariantDefinitionDto } from "@/dtos/catalog/product/product-definition";

export interface ProductDefinitionCreateInput extends CreateProductDefinitionDto { }
export interface ProductDefinitionUpdateInput extends UpdateProductDefinitionDto { }

export interface ProductVariantDefinitionCreateInput extends CreateProductVariantDefinitionDto { }
export interface ProductVariantDefinitionUpdateInput extends UpdateProductVariantDefinitionDto { }

export interface ProductDefinitionSyncTagsInput {
    tag_ids: string[];
}

export interface ProductDefinitionSyncModifiersInput {
    modifier_definition_ids: string[];
}
