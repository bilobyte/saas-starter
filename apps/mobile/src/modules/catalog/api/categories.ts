import { makeApiRequest } from "@/lib/api-client";
import { CategoryListParams, PublicCategoryListResponse } from "@starter/types";

export async function listCategories(params?: CategoryListParams) {
    return makeApiRequest<PublicCategoryListResponse, string, unknown, CategoryListParams>({
        method: "GET",
        path: "/catalog/categories",
        params,
    });
}
