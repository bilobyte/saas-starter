import { RepositoryError } from "@/common/repository-error";
import { DBExecutor } from "@/database";
import { ProductGetParams, ProductListParams } from "@starter/types";
import {
    and,
    asc,
    CategoryViewRow,
    categoryView,
    desc,
    eq,
    inArray,
    locationsTable,
    LocationRow,
    modifierOptionView,
    ModifierOptionViewRow,
    ProductModifierViewRow,
    ProductTagViewRow,
    pricesTable,
    productModifierView,
    productTagView,
    productView,
    ProductVariantViewRow,
    ProductViewRow,
    sql,
    variantView,
} from "@starter/database";
import {
    ProductModifierViewRowWithRelations,
    ProductVariantViewRowWithRelations,
    ProductViewRowWithRelations,
} from "./product.types";

type ProductInclude = NonNullable<ProductListParams["include"]>[number];

export class ProductReadRepository {
    constructor(private readonly getDb: () => DBExecutor) { }

    private get db() { return this.getDb(); }

    private getIncludeFlags(include?: ProductInclude[]) {
        const includeAll = include?.includes("*");

        return {
            category: Boolean(includeAll || include?.includes("category")),
            location: Boolean(includeAll || include?.includes("location")),
            variants: Boolean(includeAll || include?.includes("variants")),
            modifiers: Boolean(includeAll || include?.includes("modifiers")),
            tags: Boolean(includeAll || include?.includes("tags")),
        };
    }

    private buildFilters(params: ProductListParams) {
        const filters = [
            sql`${productView.product_deleted_at} is null`,
            sql`${productView.product_definition_deleted_at} is null`,
        ];

        if (params.category_id) {
            filters.push(eq(productView.product_category_id, params.category_id));
        }

        if (params.identity) {
            filters.push(eq(productView.product_definition_identity, params.identity));
        }

        if (params.location_id) {
            filters.push(eq(productView.product_location_id, params.location_id));
        }

        if (params.status) {
            filters.push(eq(productView.product_status, params.status));
        }

        return filters;
    }

    private getOrderBy(order?: string) {
        const normalized = order?.trim();
        const isDesc = Boolean(normalized?.startsWith("-"));
        const key = (isDesc ? normalized?.slice(1) : normalized) || "title";
        const direction = isDesc ? desc : asc;

        switch (key) {
            case "identity":
                return [direction(productView.product_definition_identity)] as const;
            case "created_at":
                return [direction(productView.product_created_at)] as const;
            case "updated_at":
                return [direction(productView.product_updated_at)] as const;
            case "published_at":
                return [direction(productView.product_published_at)] as const;
            case "status":
                return [direction(productView.product_status)] as const;
            case "title":
            default:
                return [direction(productView.product_definition_title)] as const;
        }
    }

    private async getProductIdsByTag(tagKey: string): Promise<string[]> {
        const rows = await this.db
            .select({ product_id: productTagView.product_id })
            .from(productTagView)
            .where(and(
                eq(productTagView.tag_key, tagKey),
                sql`${productTagView.link_deleted_at} is null`,
                sql`${productTagView.tag_deleted_at} is null`,
            ));

        return [...new Set(rows.map((row) => row.product_id))];
    }

    private async hydrateVariants(rows: ProductVariantViewRow[]): Promise<ProductVariantViewRowWithRelations[]> {
        if (rows.length === 0) return [];

        const priceIds = [...new Set(rows.map((row) => row.effective_price_id))];
        const prices = await this.db
            .select()
            .from(pricesTable)
            .where(inArray(pricesTable.id, priceIds));

        const priceById = new Map(prices.map((row) => [row.id, row]));

        return rows.map((row) => {
            const price = priceById.get(row.effective_price_id);
            if (!price) {
                throw new RepositoryError({
                    message: `Missing effective price ${row.effective_price_id} for variant ${row.variant_id}`,
                });
            }

            return {
                ...row,
                price,
            };
        });
    }

    private async hydrateRows(
        rows: ProductViewRow[],
        include?: ProductInclude[],
    ): Promise<ProductViewRowWithRelations[]> {
        if (rows.length === 0) return [];

        const flags = this.getIncludeFlags(include);
        const productIds = [...new Set(rows.map((row) => row.product_id))];
        const categoryIds = [...new Set(rows.map((row) => row.product_category_id))];
        const locationIds = [...new Set(rows.map((row) => row.product_location_id))];

        try {
            const [
                categories,
                locations,
                rawVariants,
                tags,
                modifiers,
            ]: [
                CategoryViewRow[],
                LocationRow[],
                ProductVariantViewRow[],
                ProductTagViewRow[],
                ProductModifierViewRow[],
            ] = await Promise.all([
                flags.category && categoryIds.length > 0
                    ? this.db
                        .select()
                        .from(categoryView)
                        .where(inArray(categoryView.category_id, categoryIds))
                    : Promise.resolve([] as CategoryViewRow[]),
                flags.location && locationIds.length > 0
                    ? this.db
                        .select()
                        .from(locationsTable)
                        .where(inArray(locationsTable.id, locationIds))
                    : Promise.resolve([] as LocationRow[]),
                flags.variants
                    ? this.db
                        .select()
                        .from(variantView)
                        .where(and(
                            inArray(variantView.variant_product_id, productIds),
                            sql`${variantView.variant_deleted_at} is null`,
                            sql`${variantView.variant_definition_deleted_at} is null`,
                        ))
                        .orderBy(desc(variantView.variant_is_default), asc(variantView.variant_id))
                    : Promise.resolve([] as ProductVariantViewRow[]),
                flags.tags
                    ? this.db
                        .select()
                        .from(productTagView)
                        .where(and(
                            inArray(productTagView.product_id, productIds),
                            sql`${productTagView.link_deleted_at} is null`,
                            sql`${productTagView.tag_deleted_at} is null`,
                        ))
                        .orderBy(asc(productTagView.link_position))
                    : Promise.resolve([] as ProductTagViewRow[]),
                flags.modifiers
                    ? this.db
                        .select()
                        .from(productModifierView)
                        .where(and(
                            inArray(productModifierView.product_id, productIds),
                            sql`${productModifierView.link_deleted_at} is null`,
                            sql`${productModifierView.modifier_deleted_at} is null`,
                            sql`${productModifierView.modifier_definition_deleted_at} is null`,
                        ))
                        .orderBy(asc(productModifierView.link_position))
                    : Promise.resolve([] as ProductModifierViewRow[]),
            ]);

            const modifierOptions: ModifierOptionViewRow[] =
                flags.modifiers && modifiers.length > 0
                    ? await this.db
                        .select()
                        .from(modifierOptionView)
                        .where(and(
                            inArray(
                                modifierOptionView.modifier_id,
                                [...new Set(modifiers.map((row) => row.modifier_id))],
                            ),
                            sql`${modifierOptionView.modifier_option_deleted_at} is null`,
                            sql`${modifierOptionView.modifier_option_definition_deleted_at} is null`,
                        ))
                        .orderBy(asc(modifierOptionView.position))
                    : [];

            const variants = flags.variants
                ? await this.hydrateVariants(rawVariants)
                : [];

            const categoriesById = new Map(categories.map((row) => [row.category_id, row]));
            const locationsById = new Map(locations.map((row) => [row.id, row]));

            const variantsByProductId = new Map<string, ProductVariantViewRowWithRelations[]>();
            for (const row of variants) {
                const existing = variantsByProductId.get(row.variant_product_id);
                if (existing) existing.push(row);
                else variantsByProductId.set(row.variant_product_id, [row]);
            }

            const tagsByProductId = new Map<string, typeof tags>();
            for (const row of tags) {
                const existing = tagsByProductId.get(row.product_id);
                if (existing) existing.push(row);
                else tagsByProductId.set(row.product_id, [row]);
            }

            const modifiersByProductId = new Map<string, ProductModifierViewRowWithRelations[]>();
            const modifierOptionsByModifierId = new Map<string, ModifierOptionViewRow[]>();

            for (const row of modifierOptions) {
                const existing = modifierOptionsByModifierId.get(row.modifier_id);
                if (existing) existing.push(row);
                else modifierOptionsByModifierId.set(row.modifier_id, [row]);
            }

            for (const row of modifiers) {
                const hydratedModifier: ProductModifierViewRowWithRelations = {
                    ...row,
                    options: modifierOptionsByModifierId.get(row.modifier_id) ?? [],
                };
                const existing = modifiersByProductId.get(row.product_id);
                if (existing) existing.push(hydratedModifier);
                else modifiersByProductId.set(row.product_id, [hydratedModifier]);
            }

            return rows.map((row) => ({
                ...row,
                category: flags.category ? categoriesById.get(row.product_category_id) : undefined,
                location: flags.location ? locationsById.get(row.product_location_id) : undefined,
                variants: flags.variants ? variantsByProductId.get(row.product_id) ?? [] : undefined,
                tags: flags.tags ? tagsByProductId.get(row.product_id) ?? [] : undefined,
                modifiers: flags.modifiers ? modifiersByProductId.get(row.product_id) ?? [] : undefined,
            }));
        } catch (error) {
            throw new RepositoryError({
                message: "Failed to hydrate products",
                cause: error,
            });
        }
    }

    async list(params: ProductListParams): Promise<ProductViewRowWithRelations[]> {
        const { limit, offset } = { ...params.pagination }
        const filters = this.buildFilters(params);

        if (params.tag_key) {
            const productIds = await this.getProductIdsByTag(params.tag_key);
            if (productIds.length === 0) return [];
            filters.push(inArray(productView.product_id, productIds));
        }

        const query = this.db
            .select()
            .from(productView)
            .where(and(...filters))
            .$dynamic();

        query.orderBy(...this.getOrderBy(params.order));

        if (typeof limit === "number") {
            query.limit(limit);
        }

        if (typeof offset === "number") {
            query.offset(offset);
        }

        const rows: ProductViewRow[] = await query.execute();
        return this.hydrateRows(rows, params.include);
    }

    async count(params: ProductListParams): Promise<number> {
        const filters = this.buildFilters(params);

        if (params.tag_key) {
            const productIds = await this.getProductIdsByTag(params.tag_key);
            if (productIds.length === 0) return 0;
            filters.push(inArray(productView.product_id, productIds));
        }

        const result = await this.db
            .select({ count: sql<number>`count(*)::int` })
            .from(productView)
            .where(and(...filters));

        return Number(result[0]?.count ?? 0);
    }

    async getById(id: string, params?: ProductGetParams): Promise<ProductViewRowWithRelations | null> {
        const rows: ProductViewRow[] = await this.db
            .select()
            .from(productView)
            .where(and(
                eq(productView.product_id, id),
                sql`${productView.product_deleted_at} is null`,
                sql`${productView.product_definition_deleted_at} is null`,
            ))
            .limit(1);

        if (rows.length === 0) return null;

        const hydrated = await this.hydrateRows(rows, params?.include);
        return hydrated[0] ?? null;
    }

    async listVariantsByProduct(productId: string): Promise<ProductVariantViewRowWithRelations[]> {
        const rows: ProductVariantViewRow[] = await this.db
            .select()
            .from(variantView)
            .where(and(
                eq(variantView.variant_product_id, productId),
                sql`${variantView.variant_deleted_at} is null`,
                sql`${variantView.variant_definition_deleted_at} is null`,
            ))
            .orderBy(desc(variantView.variant_is_default), asc(variantView.variant_id));

        return this.hydrateVariants(rows);
    }

    async getVariantById(id: string): Promise<ProductVariantViewRowWithRelations | null> {
        const rows: ProductVariantViewRow[] = await this.db
            .select()
            .from(variantView)
            .where(and(
                eq(variantView.variant_id, id),
                sql`${variantView.variant_deleted_at} is null`,
                sql`${variantView.variant_definition_deleted_at} is null`,
            ))
            .limit(1);

        if (rows.length === 0) return null;

        const hydrated = await this.hydrateVariants(rows);
        return hydrated[0] ?? null;
    }
}
