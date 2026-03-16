import type { PublicCategory } from "./entities";

export interface PublicCategoryResponse {
    category: PublicCategory;
}

export interface PublicCategoryListResponse {
    categories: PublicCategory[];
}
