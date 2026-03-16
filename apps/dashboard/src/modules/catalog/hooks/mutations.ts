import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
    AdminBundleCreateInput,
    AdminBundleUpdateInput,
    CategoryCreateInput,
    CategoryDefinitionCreateInput,
    CategoryDefinitionUpdateInput,
    CategoryUpdateInput,
    ModifierCreateInput,
    ModifierDefinitionCreateInput,
    ModifierDefinitionUpdateInput,
    ModifierOptionCreateInput,
    ModifierOptionDefinitionCreateInput,
    ModifierOptionDefinitionUpdateInput,
    ModifierOptionUpdateInput,
    ModifierUpdateInput,
    ProductCreateInput,
    ProductDefinitionCreateInput,
    ProductDefinitionSyncModifiersInput,
    ProductDefinitionSyncTagsInput,
    ProductDefinitionUpdateInput,
    ProductUpdateInput,
    ProductVariantCreateInput,
    ProductVariantDefinitionCreateInput,
    ProductVariantDefinitionUpdateInput,
    ProductVariantUpdateInput,
    TagCreateInput,
    TagUpdateInput,
} from "@starter/types";
import {
    createBundle,
    createCategory,
    createCategoryDefinition,
    createModifier,
    createModifierDefinition,
    createModifierOption,
    createModifierOptionDefinition,
    createProduct,
    createProductFromDefinition,
    createProductDefinition,
    createProductVariant,
    createProductVariantDefinition,
    createTag,
    deleteBundle,
    deleteCategory,
    deleteCategoryDefinition,
    deleteModifier,
    deleteModifierDefinition,
    deleteModifierOption,
    deleteModifierOptionDefinition,
    deleteProduct,
    deleteProductDefinition,
    deleteProductVariant,
    deleteProductVariantDefinition,
    deleteTag,
    syncProductDefinitionModifiers,
    syncProductDefinitionTags,
    updateBundle,
    updateCategory,
    updateCategoryDefinition,
    updateModifier,
    updateModifierDefinition,
    updateModifierOption,
    updateModifierOptionDefinition,
    updateProduct,
    updateProductDefinition,
    updateProductVariant,
    updateProductVariantDefinition,
    updateTag,
} from "../api";
import { CATALOG_KEYS } from "./keys";

export function useCreateProductDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (input: ProductDefinitionCreateInput) => {
            const { error, data } = await createProductDefinition(input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useUpdateProductDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, input }: { id: string; input: ProductDefinitionUpdateInput }) => {
            const { error, data } = await updateProductDefinition(id, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useDeleteProductDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            const { error } = await deleteProductDefinition(id);
            if (error) throw new Error(error.message);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useSyncProductDefinitionTags() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, input }: { id: string; input: ProductDefinitionSyncTagsInput }) => {
            const { error, data } = await syncProductDefinitionTags(id, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.productDefinition(id) });
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.productDefinitions() });
        },
    });
}

export function useSyncProductDefinitionModifiers() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({
            id,
            input,
        }: {
            id: string;
            input: ProductDefinitionSyncModifiersInput;
        }) => {
            const { error, data } = await syncProductDefinitionModifiers(id, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.productDefinition(id) });
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.productDefinitions() });
        },
    });
}

export function useCreateProductVariantDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({
            productDefinitionId,
            input,
        }: {
            productDefinitionId: string;
            input: ProductVariantDefinitionCreateInput;
        }) => {
            const { error, data } = await createProductVariantDefinition(productDefinitionId, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: (_, { productDefinitionId }) => {
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.productDefinition(productDefinitionId) });
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.productDefinitions() });
        },
    });
}

export function useUpdateProductVariantDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({
            productDefinitionId,
            variantDefinitionId,
            input,
        }: {
            productDefinitionId: string;
            variantDefinitionId: string;
            input: ProductVariantDefinitionUpdateInput;
        }) => {
            const { error, data } = await updateProductVariantDefinition(
                productDefinitionId,
                variantDefinitionId,
                input,
            );
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: (_, { productDefinitionId }) => {
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.productDefinition(productDefinitionId) });
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.productDefinitions() });
        },
    });
}

export function useDeleteProductVariantDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({
            productDefinitionId,
            variantDefinitionId,
        }: {
            productDefinitionId: string;
            variantDefinitionId: string;
        }) => {
            const { error } = await deleteProductVariantDefinition(productDefinitionId, variantDefinitionId);
            if (error) throw new Error(error.message);
        },
        onSuccess: (_, { productDefinitionId }) => {
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.productDefinition(productDefinitionId) });
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.productDefinitions() });
        },
    });
}

export function useCreateProduct() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (input: ProductCreateInput) => {
            const { error, data } = await createProduct(input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useCreateProductFromDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (input: { product_definition_id: string; status?: "draft" | "published" }) => {
            const { error, data } = await createProductFromDefinition(input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useUpdateProduct() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, input }: { id: string; input: ProductUpdateInput }) => {
            const { error, data } = await updateProduct(id, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useDeleteProduct() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            const { error } = await deleteProduct(id);
            if (error) throw new Error(error.message);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useCreateProductVariant() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ productId, input }: { productId: string; input: ProductVariantCreateInput }) => {
            const { error, data } = await createProductVariant(productId, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: (_, { productId }) => {
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.product(productId) });
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.products() });
        },
    });
}

export function useUpdateProductVariant() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({
            productId,
            variantId,
            input,
        }: {
            productId: string;
            variantId: string;
            input: ProductVariantUpdateInput;
        }) => {
            const { error, data } = await updateProductVariant(productId, variantId, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: (_, { productId }) => {
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.product(productId) });
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.products() });
        },
    });
}

export function useDeleteProductVariant() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ productId, variantId }: { productId: string; variantId: string }) => {
            const { error } = await deleteProductVariant(productId, variantId);
            if (error) throw new Error(error.message);
        },
        onSuccess: (_, { productId }) => {
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.product(productId) });
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.products() });
        },
    });
}

export function useCreateCategoryDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (input: CategoryDefinitionCreateInput) => {
            const { error, data } = await createCategoryDefinition(input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useUpdateCategoryDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, input }: { id: string; input: CategoryDefinitionUpdateInput }) => {
            const { error, data } = await updateCategoryDefinition(id, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useDeleteCategoryDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            const { error } = await deleteCategoryDefinition(id);
            if (error) throw new Error(error.message);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useCreateCategory() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (input: CategoryCreateInput) => {
            const { error, data } = await createCategory(input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useUpdateCategory() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, input }: { id: string; input: CategoryUpdateInput }) => {
            const { error, data } = await updateCategory(id, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useDeleteCategory() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            const { error } = await deleteCategory(id);
            if (error) throw new Error(error.message);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useCreateModifierDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (input: ModifierDefinitionCreateInput) => {
            const { error, data } = await createModifierDefinition(input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useUpdateModifierDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, input }: { id: string; input: ModifierDefinitionUpdateInput }) => {
            const { error, data } = await updateModifierDefinition(id, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useDeleteModifierDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            const { error } = await deleteModifierDefinition(id);
            if (error) throw new Error(error.message);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useCreateModifierOptionDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({
            modifierDefinitionId,
            input,
        }: {
            modifierDefinitionId: string;
            input: ModifierOptionDefinitionCreateInput;
        }) => {
            const { error, data } = await createModifierOptionDefinition(modifierDefinitionId, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: (_, { modifierDefinitionId }) => {
            queryClient.invalidateQueries({
                queryKey: CATALOG_KEYS.modifierDefinition(modifierDefinitionId),
            });
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.modifierDefinitions() });
        },
    });
}

export function useUpdateModifierOptionDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({
            modifierDefinitionId,
            optionDefinitionId,
            input,
        }: {
            modifierDefinitionId: string;
            optionDefinitionId: string;
            input: ModifierOptionDefinitionUpdateInput;
        }) => {
            const { error, data } = await updateModifierOptionDefinition(
                modifierDefinitionId,
                optionDefinitionId,
                input,
            );
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: (_, { modifierDefinitionId }) => {
            queryClient.invalidateQueries({
                queryKey: CATALOG_KEYS.modifierDefinition(modifierDefinitionId),
            });
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.modifierDefinitions() });
        },
    });
}

export function useDeleteModifierOptionDefinition() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({
            modifierDefinitionId,
            optionDefinitionId,
        }: {
            modifierDefinitionId: string;
            optionDefinitionId: string;
        }) => {
            const { error } = await deleteModifierOptionDefinition(
                modifierDefinitionId,
                optionDefinitionId,
            );
            if (error) throw new Error(error.message);
        },
        onSuccess: (_, { modifierDefinitionId }) => {
            queryClient.invalidateQueries({
                queryKey: CATALOG_KEYS.modifierDefinition(modifierDefinitionId),
            });
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.modifierDefinitions() });
        },
    });
}

export function useCreateModifier() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (input: ModifierCreateInput) => {
            const { error, data } = await createModifier(input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useUpdateModifier() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, input }: { id: string; input: ModifierUpdateInput }) => {
            const { error, data } = await updateModifier(id, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useDeleteModifier() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            const { error } = await deleteModifier(id);
            if (error) throw new Error(error.message);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useCreateModifierOption() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ modifierId, input }: { modifierId: string; input: ModifierOptionCreateInput }) => {
            const { error, data } = await createModifierOption(modifierId, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: (_, { modifierId }) => {
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.modifier(modifierId) });
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.modifiers() });
        },
    });
}

export function useUpdateModifierOption() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({
            modifierId,
            optionId,
            input,
        }: {
            modifierId: string;
            optionId: string;
            input: ModifierOptionUpdateInput;
        }) => {
            const { error, data } = await updateModifierOption(modifierId, optionId, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: (_, { modifierId }) => {
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.modifier(modifierId) });
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.modifiers() });
        },
    });
}

export function useDeleteModifierOption() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ modifierId, optionId }: { modifierId: string; optionId: string }) => {
            const { error } = await deleteModifierOption(modifierId, optionId);
            if (error) throw new Error(error.message);
        },
        onSuccess: (_, { modifierId }) => {
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.modifier(modifierId) });
            queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.modifiers() });
        },
    });
}

export function useCreateBundle() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (input: AdminBundleCreateInput) => {
            const { error, data } = await createBundle(input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useUpdateBundle() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, input }: { id: string; input: AdminBundleUpdateInput }) => {
            const { error, data } = await updateBundle(id, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useDeleteBundle() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            const { error } = await deleteBundle(id);
            if (error) throw new Error(error.message);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.all }),
    });
}

export function useCreateTag() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (input: TagCreateInput) => {
            const { error, data } = await createTag(input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.tags() }),
    });
}

export function useUpdateTag() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, input }: { id: string; input: TagUpdateInput }) => {
            const { error, data } = await updateTag(id, input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.tags() }),
    });
}

export function useDeleteTag() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            const { error } = await deleteTag(id);
            if (error) throw new Error(error.message);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEYS.tags() }),
    });
}
