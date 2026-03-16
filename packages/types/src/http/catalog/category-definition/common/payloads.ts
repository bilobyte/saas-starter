import type {
    CreateCategoryDefinitionDto,
    UpdateCategoryDefinitionDto,
} from "@/dtos/catalog/category/category-definition";

export interface CategoryDefinitionCreateInput extends CreateCategoryDefinitionDto { }
export interface CategoryDefinitionUpdateInput extends UpdateCategoryDefinitionDto { }
