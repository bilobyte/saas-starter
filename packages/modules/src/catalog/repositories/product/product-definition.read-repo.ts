import { RepositoryError } from "@/common/repository-error";
import { DBExecutor } from "@/database";
import { ProductDefinitionGetParams, ProductDefinitionListParams } from "@starter/types";
import {
    and,
    asc,
    CategoryDefinitionRow,
    categoryDefinitionsTable,
    desc,
    eq,
    inArray,
    locationsTable,
    LocationRow,
    modifierOptionDefinitionsTable,
    ModifierOptionDefinitionRow,
    pricesTable,
    ProductDefinitionModifierViewRow,
    productDefinitionModifierView,
    ProductDefinitionRow,
    productDefinitionsTable,
    ProductDefinitionTagViewRow,
    productDefinitionTagView,
    ProductVariantDefinitionRow,
    sql,
    variantDefinitionsTable,
} from "@starter/database";
import {
    ProductDefinitionRowWithRelations,
    ProductVariantDefinitionRowWithRelations,
} from "./product.types";

type ProductDefinitionInclude = NonNullable<ProductDefinitionListParams["include"]>[number];

export class ProductDefinitionReadRepository {
    constructor(private readonly getDb: () => DBExecutor) {}

    private get db() { return this.getDb(); }

    private getIncludeFlags(include?: ProductDefinitionInclude[]) {
        const includeAll = include?.includes("*");

        return {
            category: Boolean(includeAll || include?.includes("category")),
            variants: Boolean(includeAll || include?.includes("variants")),
            modifiers: Boolean(includeAll || include?.includes("modifiers")),
            tags: Boolean(includeAll || include?.includes("tags")),
            location: Boolean(includeAll),
        };
    }

    private buildFilters(params: ProductDefinitionListParams) {
        const filter = params.filter;
        const filters = [sql`${productDefinitionsTable.deleted_at} is null`];

        if (filter?.product_id) {
            filters.push(eq(productDefinitionsTable.id, filter.product_id));
        }

        if (filter?.managed_by) {
            filters.push(eq(productDefinitionsTable.managed_by, filter.managed_by));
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
                return [direction(productDefinitionsTable.identity)] as const;
            case "created_at":
                return [direction(productDefinitionsTable.created_at)] as const;
            case "updated_at":
                return [direction(productDefinitionsTable.updated_at)] as const;
            case "title":
            default:
                return [direction(productDefinitionsTable.title)] as const;
        }
    }

    private async hydrateVariants(
        rows: ProductVariantDefinitionRow[],
    ): Promise<ProductVariantDefinitionRowWithRelations[]> {
        if (rows.length === 0) return [];

        const priceIds = [...new Set(rows.map((row) => row.price_id))];
        const prices = await this.db
            .select()
            .from(pricesTable)
            .where(inArray(pricesTable.id, priceIds));

        const priceById = new Map(prices.map((row) => [row.id, row]));

        return rows.map((row) => {
            const price = priceById.get(row.price_id);
            if (!price) {
                throw new RepositoryError({
                    message: `Missing price ${row.price_id} for variant definition ${row.id}`,
                });
            }

            return {
                ...row,
                price,
            };
        });
    }

    private async hydrateDefinitionModifiers(
        rows: ProductDefinitionModifierViewRow[],
    ): Promise<NonNullable<ProductDefinitionRowWithRelations["modifier_definitions"]>> {
        if (rows.length === 0) return [];

        const modifierDefinitionIds = [...new Set(rows.map((row) => row.link_modifier_definition_id))];
        const optionDefinitions: ModifierOptionDefinitionRow[] = await this.db
            .select()
            .from(modifierOptionDefinitionsTable)
            .where(and(
                inArray(
                    modifierOptionDefinitionsTable.modifier_definition_id,
                    modifierDefinitionIds,
                ),
                sql`${modifierOptionDefinitionsTable.deleted_at} is null`,
            ))
            .orderBy(asc(modifierOptionDefinitionsTable.position));

        const optionDefinitionsByModifierId = new Map<string, ModifierOptionDefinitionRow[]>();
        for (const row of optionDefinitions) {
            const existing = optionDefinitionsByModifierId.get(row.modifier_definition_id);
            if (existing) existing.push(row);
            else optionDefinitionsByModifierId.set(row.modifier_definition_id, [row]);
        }

        return rows.map((row) => ({
            ...row,
            option_definitions: optionDefinitionsByModifierId.get(row.link_modifier_definition_id) ?? [],
        }));
    }

    private async hydrateRows(
        rows: ProductDefinitionRow[],
        include?: ProductDefinitionInclude[],
    ): Promise<ProductDefinitionRowWithRelations[]> {
        if (rows.length === 0) return [];

        const flags = this.getIncludeFlags(include);
        const productDefinitionIds = [...new Set(rows.map((row) => row.id))];
        const categoryDefinitionIds = [...new Set(rows.map((row) => row.category_definition_id))];
        const ownerLocationIds = [
            ...new Set(rows.map((row) => row.owner_location_id).filter((id): id is string => Boolean(id))),
        ];

        try {
            const [
                categories,
                locations,
                rawVariants,
                tags,
                modifiers,
            ]: [
                CategoryDefinitionRow[],
                LocationRow[],
                ProductVariantDefinitionRow[],
                ProductDefinitionTagViewRow[],
                ProductDefinitionModifierViewRow[],
            ] = await Promise.all([
                flags.category && categoryDefinitionIds.length > 0
                    ? this.db
                        .select()
                        .from(categoryDefinitionsTable)
                        .where(and(
                            inArray(categoryDefinitionsTable.id, categoryDefinitionIds),
                            sql`${categoryDefinitionsTable.deleted_at} is null`,
                        ))
                    : Promise.resolve([] as CategoryDefinitionRow[]),
                flags.location && ownerLocationIds.length > 0
                    ? this.db
                        .select()
                        .from(locationsTable)
                        .where(inArray(locationsTable.id, ownerLocationIds))
                    : Promise.resolve([] as LocationRow[]),
                flags.variants
                    ? this.db
                        .select()
                        .from(variantDefinitionsTable)
                        .where(and(
                            inArray(variantDefinitionsTable.product_definition_id, productDefinitionIds),
                            sql`${variantDefinitionsTable.deleted_at} is null`,
                        ))
                        .orderBy(
                            desc(variantDefinitionsTable.is_default),
                            asc(variantDefinitionsTable.id),
                        )
                    : Promise.resolve([] as ProductVariantDefinitionRow[]),
                flags.tags
                    ? this.db
                        .select()
                        .from(productDefinitionTagView)
                        .where(and(
                            inArray(productDefinitionTagView.link_product_definition_id, productDefinitionIds),
                            sql`${productDefinitionTagView.link_deleted_at} is null`,
                            sql`${productDefinitionTagView.tag_deleted_at} is null`,
                        ))
                        .orderBy(asc(productDefinitionTagView.link_position))
                    : Promise.resolve([] as ProductDefinitionTagViewRow[]),
                flags.modifiers
                    ? this.db
                        .select()
                        .from(productDefinitionModifierView)
                        .where(and(
                            inArray(
                                productDefinitionModifierView.link_product_definition_id,
                                productDefinitionIds,
                            ),
                            sql`${productDefinitionModifierView.link_deleted_at} is null`,
                            sql`${productDefinitionModifierView.modifier_definition_deleted_at} is null`,
                        ))
                        .orderBy(asc(productDefinitionModifierView.link_position))
                    : Promise.resolve([] as ProductDefinitionModifierViewRow[]),
            ]);

            const variants = flags.variants
                ? await this.hydrateVariants(rawVariants)
                : [];
            const hydratedModifiers: NonNullable<ProductDefinitionRowWithRelations["modifier_definitions"]> = flags.modifiers
                ? await this.hydrateDefinitionModifiers(modifiers)
                : [];

            const categoriesById = new Map(categories.map((row) => [row.id, row]));
            const locationsById = new Map(locations.map((row) => [row.id, row]));

            const variantsByProductDefinitionId = new Map<string, ProductVariantDefinitionRowWithRelations[]>();
            for (const row of variants) {
                const existing = variantsByProductDefinitionId.get(row.product_definition_id);
                if (existing) existing.push(row);
                else variantsByProductDefinitionId.set(row.product_definition_id, [row]);
            }

            const tagsByProductDefinitionId = new Map<string, ProductDefinitionTagViewRow[]>();
            for (const row of tags) {
                const existing = tagsByProductDefinitionId.get(row.link_product_definition_id);
                if (existing) existing.push(row);
                else tagsByProductDefinitionId.set(row.link_product_definition_id, [row]);
            }

            const modifiersByProductDefinitionId = new Map<string, NonNullable<ProductDefinitionRowWithRelations["modifier_definitions"]>[number][]>();
            for (const row of hydratedModifiers) {
                const existing = modifiersByProductDefinitionId.get(row.link_product_definition_id);
                if (existing) existing.push(row);
                else modifiersByProductDefinitionId.set(row.link_product_definition_id, [row]);
            }

            return rows.map((row) => ({
                ...row,
                category_definition: flags.category
                    ? categoriesById.get(row.category_definition_id)
                    : undefined,
                location: flags.location && row.owner_location_id
                    ? locationsById.get(row.owner_location_id)
                    : undefined,
                variant_definitions: flags.variants
                    ? variantsByProductDefinitionId.get(row.id) ?? []
                    : undefined,
                tags: flags.tags ? tagsByProductDefinitionId.get(row.id) ?? [] : undefined,
                modifier_definitions: flags.modifiers
                    ? modifiersByProductDefinitionId.get(row.id) ?? []
                    : undefined,
            }));
        } catch (error) {
            throw new RepositoryError({
                message: "Failed to hydrate product definitions",
                cause: error,
            });
        }
    }

    async list(params: ProductDefinitionListParams): Promise<ProductDefinitionRowWithRelations[]> {
        const { limit, offset } = { ...params.pagination }
        const filters = this.buildFilters(params);

        const query = this.db
            .select()
            .from(productDefinitionsTable)
            .where(and(...filters))
            .$dynamic();

        query.orderBy(...this.getOrderBy(params.order));

        if (typeof limit === "number") {
            query.limit(limit);
        }

        if (typeof offset === "number") {
            query.offset(offset);
        }

        const rows: ProductDefinitionRow[] = await query.execute();
        return this.hydrateRows(rows, params.include);
    }

    async count(params: ProductDefinitionListParams): Promise<number> {
        const filters = this.buildFilters(params);

        const result = await this.db
            .select({ count: sql<number>`count(*)::int` })
            .from(productDefinitionsTable)
            .where(and(...filters));

        return Number(result[0]?.count ?? 0);
    }

    async getById(
        id: string,
        params?: ProductDefinitionGetParams,
    ): Promise<ProductDefinitionRowWithRelations | null> {
        const rows: ProductDefinitionRow[] = await this.db
            .select()
            .from(productDefinitionsTable)
            .where(and(
                eq(productDefinitionsTable.id, id),
                sql`${productDefinitionsTable.deleted_at} is null`,
            ))
            .limit(1);

        if (rows.length === 0) return null;

        const hydrated = await this.hydrateRows(rows, params?.include);
        return hydrated[0] ?? null;
    }

    async listVariantsByProductDefinition(
        productDefinitionId: string,
    ): Promise<ProductVariantDefinitionRowWithRelations[]> {
        const rows: ProductVariantDefinitionRow[] = await this.db
            .select()
            .from(variantDefinitionsTable)
            .where(and(
                eq(variantDefinitionsTable.product_definition_id, productDefinitionId),
                sql`${variantDefinitionsTable.deleted_at} is null`,
            ))
            .orderBy(desc(variantDefinitionsTable.is_default), asc(variantDefinitionsTable.id));

        return this.hydrateVariants(rows);
    }

    async getVariantById(id: string): Promise<ProductVariantDefinitionRowWithRelations | null> {
        const rows: ProductVariantDefinitionRow[] = await this.db
            .select()
            .from(variantDefinitionsTable)
            .where(and(
                eq(variantDefinitionsTable.id, id),
                sql`${variantDefinitionsTable.deleted_at} is null`,
            ))
            .limit(1);

        if (rows.length === 0) return null;

        const hydrated = await this.hydrateVariants(rows);
        return hydrated[0] ?? null;
    }
}
