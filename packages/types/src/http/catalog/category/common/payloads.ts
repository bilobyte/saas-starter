import type { CreateCategoryDto, UpdateCategoryDto } from "@/dtos/catalog/category/category";

export interface CategoryCreateInput extends CreateCategoryDto { }
export interface CategoryUpdateInput extends UpdateCategoryDto { }
