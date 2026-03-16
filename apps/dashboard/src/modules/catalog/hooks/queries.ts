import { useQuery } from "@tanstack/react-query";
import type {
    AdminBundle,
    AdminBundleGetParams,
    AdminBundleListParams,
    AdminCategory,
    AdminCategoryDefinition,
    AdminCategoryDefinitionGetParams,
    AdminCategoryDefinitionListParams,
    AdminCategoryGetParams,
    AdminCategoryListParams,
    AdminModifier,
    AdminModifierDefinition,
    AdminModifierDefinitionGetParams,
    AdminModifierDefinitionListParams,
    AdminModifierListParams,
    AdminProduct,
    AdminProductDefinition,
    AdminProductDefinitionGetParams,
    AdminProductDefinitionListParams,
    AdminProductListParams,
    AdminProductListResponse,
    AdminProductGetParams,
    AdminTag,
} from "@starter/types";
import {
    getBundle,
    getCategory,
    getCategoryDefinition,
    getModifier,
    getModifierDefinition,
    getProduct,
    getProductDefinition,
    getTag,
    listBundles,
    listCategories,
    listCategoryDefinitions,
    listModifierDefinitions,
    listModifiers,
    listProductDefinitions,
    listProducts,
    listTags,
} from "../api";
import { CATALOG_KEYS } from "./keys";

export function useProductDefinitions(params?: AdminProductDefinitionListParams) {
    return useQuery({
        queryKey: CATALOG_KEYS.productDefinitions(params),
        queryFn: async () => {
            const { error, data } = await listProductDefinitions(params);
            if (error) throw new Error(error.message);
            return data;
        },
    });
}

export function useProductDefinition(id?: string, params?: AdminProductDefinitionGetParams) {
    return useQuery({
        queryKey: CATALOG_KEYS.productDefinition(id!, params),
        queryFn: async (): Promise<AdminProductDefinition> => {
            const { error, data } = await getProductDefinition(id!, params);
            if (error) throw new Error(error.message);
            return data.product_definition;
        },
        enabled: !!id,
    });
}

export function useProducts(params?: AdminProductListParams) {
    return useQuery({
        queryKey: CATALOG_KEYS.products(params),
        queryFn: async (): Promise<AdminProductListResponse> => {
            const { error, data } = await listProducts(params);
            if (error) throw new Error(error.message);
            return data;
        },
    });
}

export function useProduct(id?: string, params?: AdminProductGetParams) {
    return useQuery({
        queryKey: CATALOG_KEYS.product(id!, params),
        queryFn: async (): Promise<AdminProduct> => {
            const { error, data } = await getProduct(id!, params);
            if (error) throw new Error(error.message);
            return data.product;
        },
        enabled: !!id,
    });
}

export function useCategoryDefinitions(params?: AdminCategoryDefinitionListParams) {
    return useQuery({
        queryKey: CATALOG_KEYS.categoryDefinitions(params),
        queryFn: async () => {
            const { error, data } = await listCategoryDefinitions(params);
            if (error) throw new Error(error.message);
            return data.category_definitions;
        },
    });
}

export function useCategoryDefinition(id?: string, params?: AdminCategoryDefinitionGetParams) {
    return useQuery({
        queryKey: CATALOG_KEYS.categoryDefinition(id!, params),
        queryFn: async (): Promise<AdminCategoryDefinition> => {
            const { error, data } = await getCategoryDefinition(id!, params);
            if (error) throw new Error(error.message);
            return data.category_definition;
        },
        enabled: !!id,
    });
}

export function useCategories(params?: AdminCategoryListParams) {
    return useQuery({
        queryKey: CATALOG_KEYS.categories(params),
        queryFn: async (): Promise<AdminCategory[]> => {
            const { error, data } = await listCategories(params);
            if (error) throw new Error(error.message);
            return data.categories;
        },
    });
}

export function useCategory(id?: string, params?: AdminCategoryGetParams) {
    return useQuery({
        queryKey: CATALOG_KEYS.category(id!, params),
        queryFn: async (): Promise<AdminCategory> => {
            const { error, data } = await getCategory(id!, params);
            if (error) throw new Error(error.message);
            return data.category;
        },
        enabled: !!id,
    });
}

export function useModifierDefinitions(params?: AdminModifierDefinitionListParams) {
    return useQuery({
        queryKey: CATALOG_KEYS.modifierDefinitions(params),
        queryFn: async () => {
            const { error, data } = await listModifierDefinitions(params);
            if (error) throw new Error(error.message);
            return data.modifier_definitions;
        },
    });
}

export function useModifierDefinition(id?: string, params?: AdminModifierDefinitionGetParams) {
    return useQuery({
        queryKey: CATALOG_KEYS.modifierDefinition(id!, params),
        queryFn: async (): Promise<AdminModifierDefinition> => {
            const { error, data } = await getModifierDefinition(id!, params);
            if (error) throw new Error(error.message);
            return data.modifier_definition;
        },
        enabled: !!id,
    });
}

export function useModifiers(params?: AdminModifierListParams) {
    return useQuery({
        queryKey: CATALOG_KEYS.modifiers(params),
        queryFn: async (): Promise<AdminModifier[]> => {
            const { error, data } = await listModifiers(params);
            if (error) throw new Error(error.message);
            return data.modifiers;
        },
    });
}

export function useModifier(id?: string) {
    return useQuery({
        queryKey: CATALOG_KEYS.modifier(id!),
        queryFn: async (): Promise<AdminModifier> => {
            const { error, data } = await getModifier(id!);
            if (error) throw new Error(error.message);
            return data.modifier;
        },
        enabled: !!id,
    });
}

export function useBundles(params?: AdminBundleListParams) {
    return useQuery({
        queryKey: CATALOG_KEYS.bundles(params),
        queryFn: async (): Promise<AdminBundle[]> => {
            const { error, data } = await listBundles(params);
            if (error) throw new Error(error.message);
            return data.bundles;
        },
    });
}

export function useBundle(id?: string, params?: AdminBundleGetParams) {
    return useQuery({
        queryKey: CATALOG_KEYS.bundle(id!, params),
        queryFn: async (): Promise<AdminBundle> => {
            const { error, data } = await getBundle(id!, params);
            if (error) throw new Error(error.message);
            return data.bundle;
        },
        enabled: !!id,
    });
}

export function useTags() {
    return useQuery({
        queryKey: CATALOG_KEYS.tags(),
        queryFn: async (): Promise<AdminTag[]> => {
            const { error, data } = await listTags();
            if (error) throw new Error(error.message);
            return data.tags;
        },
    });
}

export function useTag(id?: string) {
    return useQuery({
        queryKey: CATALOG_KEYS.tag(id!),
        queryFn: async (): Promise<AdminTag> => {
            const { error, data } = await getTag(id!);
            if (error) throw new Error(error.message);
            return data.tag;
        },
        enabled: !!id,
    });
}

export function useTagProducts(tagKey?: string) {
    const params: AdminProductListParams = { tag_key: tagKey!, include: ["variants"] };
    return useQuery({
        queryKey: CATALOG_KEYS.products(params),
        queryFn: async (): Promise<AdminProduct[]> => {
            const { error, data } = await listProducts(params);
            if (error) throw new Error(error.message);
            return data.products;
        },
        enabled: !!tagKey,
    });
}
