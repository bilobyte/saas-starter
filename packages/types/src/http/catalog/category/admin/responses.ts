import type { AdminCategory } from "./entities";

export interface AdminCategoryResponse {
    category: AdminCategory;
}

export interface AdminCategoryListResponse {
    categories: AdminCategory[];
}
