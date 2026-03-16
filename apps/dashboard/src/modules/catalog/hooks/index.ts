export { CATALOG_KEYS } from "./keys";

export {
    useCategory,
    useCategories,
    useCategoryDefinition,
    useCategoryDefinitions,

    useModifier,
    useModifiers,
    useModifierDefinition,
    useModifierDefinitions,

    useBundles,
    useBundle,

    useProducts,
    useProduct,
    useProductDefinition,
    useProductDefinitions,

    useTags,
    useTag,
    useTagProducts,
} from "./queries";

export {
    useCreateCategoryDefinition,
    useCreateCategory,
    useUpdateCategoryDefinition,
    useUpdateCategory,
    useDeleteCategoryDefinition,
    useDeleteCategory,

    useCreateProductDefinition,
    useCreateProduct,
    useCreateProductVariantDefinition,
    useSyncProductDefinitionTags,
    useSyncProductDefinitionModifiers,
    useUpdateProductDefinition,
    useUpdateProduct,
    useUpdateProductVariantDefinition,
    useDeleteProductDefinition,
    useDeleteProduct,
    useDeleteProductVariantDefinition,

    useCreateProductVariant,
    useUpdateProductVariant,
    useDeleteProductVariant,

    useCreateModifierDefinition,
    useUpdateModifierDefinition,
    useDeleteModifierDefinition,
    useCreateModifierOptionDefinition,
    useUpdateModifierOptionDefinition,
    useDeleteModifierOptionDefinition,
    useCreateModifier,
    useUpdateModifier,
    useDeleteModifier,
    useCreateModifierOption,
    useUpdateModifierOption,
    useDeleteModifierOption,

    useCreateBundle,
    useUpdateBundle,
    useDeleteBundle,

    useCreateTag,
    useUpdateTag,
    useDeleteTag
} from "./mutations";
