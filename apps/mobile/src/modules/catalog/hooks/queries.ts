import { useQuery } from "@tanstack/react-query";
import {
    PublicCategoryGetParams,
    PublicCategoryListParams,
    PublicProductGetParams,
    PublicProductListParams,
    PublicMenuItemGetParams,
    PublicMenuItemListParams,
} from "@starter/types";
import { listProducts, getProduct } from "../api/items";
import { listCategories } from "../api/categories";
import { CATALOG_KEYS } from "./keys";
import { toCategory, toProduct } from "../mappers";
import { Product } from "../types";
import { useLocation } from "@/modules/location";

export const useProducts = (params?: PublicProductListParams) => {
    const { location } = useLocation();
    const scopedParams: PublicProductListParams | undefined = location?.id
        ? { ...params, location_id: location.id }
        : params;

    return useQuery({
        queryKey: CATALOG_KEYS.products(scopedParams),
        queryFn: async () => {
            const response = await listProducts(scopedParams);
            if (!response.ok) throw response.error;
            return response.data.products.map(toProduct);
        },
        enabled: Boolean(location?.id),
    });
};

export const useProduct = (id: string, params?: PublicProductGetParams) => {
    const { location } = useLocation();
    return useQuery({
        queryKey: CATALOG_KEYS.product(id, params),
        queryFn: async () => {
            const response = await getProduct(id, params);
            if (!response.ok) throw response.error;
            return toProduct(response.data.product);
        },
        enabled: Boolean(id) && Boolean(location?.id),
    });
};

export const useCategories = (params?: PublicCategoryListParams) => {
    const { location } = useLocation();
    const scopedParams: PublicCategoryListParams | undefined = location?.id
        ? { ...params, location_id: location.id }
        : params;

    return useQuery({
        queryKey: CATALOG_KEYS.categories(scopedParams),
        queryFn: async () => {
            const response = await listCategories(scopedParams);
            if (!response.ok) throw response.error;
            return response.data.categories.map(toCategory);
        },
        enabled: Boolean(location?.id),
    });
};

// Public catalog currently does not expose /catalog/categories/:id.
// Reuse list data and pick the category by id.
export const useCategory = (id: string, params?: PublicCategoryGetParams) => {
    const categoriesQuery = useCategories(params);

    return {
        ...categoriesQuery,
        data: categoriesQuery.data?.find((category) => category.id === id),
    };
};

export const useSearch = (query: string) => {
    const { location } = useLocation();
    return useQuery({
        queryKey: CATALOG_KEYS.search(`${location?.id ?? "none"}:${query}`),
        queryFn: async (): Promise<Product[]> => {
            const response = await listProducts(
                location?.id
                    ? { location_id: location.id, limit: 200, offset: 0 }
                    : { limit: 200, offset: 0 }
            );
            if (!response.ok) throw response.error;

            const allProducts = response.data.products.map(toProduct);
            const searchLower = query.toLowerCase().trim();

            return allProducts.filter((product) =>
                product.name.toLowerCase().includes(searchLower) ||
                (product.description && product.description.toLowerCase().includes(searchLower))
            );
        },
        enabled: query.length >= 2 && Boolean(location?.id),
        staleTime: 30000,
    });
};

/** @deprecated Use useProducts */
export const useMenuItems = (params?: PublicMenuItemListParams) => {
    return useProducts(params);
};

/** @deprecated Use useProduct */
export const useMenuItem = (id: string, params?: PublicMenuItemGetParams) => {
    return useProduct(id, params);
};
