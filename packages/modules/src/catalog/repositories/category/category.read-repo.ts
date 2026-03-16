import { RepositoryError } from "@/common/repository-error";
import { DBExecutor } from "@/database";
import { CategoryGetParams, CategoryListParams } from "@starter/types";
import {
    and,
    asc,
    categoryView,
    CategoryViewRow,
    desc,
    eq,
    inArray,
    locationsTable,
    LocationRow,
    ProductViewRow,
    productView,
    sql,
} from "@starter/database";
import { CategoryViewRowWithRelations } from "./category.types";

type CategoryInclude = NonNullable<CategoryListParams["include"]>[number];

export class CategoryReadRepository {
    constructor(private readonly getDb: () => DBExecutor) { }

    private get db() { return this.getDb(); }

    private getIncludeFlags(include?: CategoryInclude[]) {
        const includeAll = include?.includes("*");

        return {
            products: Boolean(includeAll || include?.includes("products")),
            location: Boolean(includeAll),
        };
    }

    private buildFilters(params: CategoryListParams) {
        const filter = params.filter;
        const filters = [sql`${categoryView.category_deleted_at} is null`];
        const locationId = params.location_id;

        if (locationId) {
            filters.push(eq(categoryView.category_location_id, locationId));
        }

        if (filter?.managed_by) {
            filters.push(eq(categoryView.category_definition_managed_by, filter.managed_by));
        }

        return filters;
    }

    private getOrderBy(order?: string) {
        const normalized = order?.trim();
        const isDesc = Boolean(normalized?.startsWith("-"));
        const key = (isDesc ? normalized?.slice(1) : normalized) || "position";
        const direction = isDesc ? desc : asc;

        switch (key) {
            case "name":
                return [direction(categoryView.name)] as const;
            case "created_at":
                return [direction(categoryView.category_created_at)] as const;
            case "updated_at":
                return [direction(categoryView.category_updated_at)] as const;
            case "product_count":
                return [direction(categoryView.product_count)] as const;
            case "position":
            default:
                return [direction(categoryView.category_position)] as const;
        }
    }

    private async hydrateRows(rows: CategoryViewRow[], include?: CategoryInclude[]): Promise<CategoryViewRowWithRelations[]> {
        if (rows.length === 0) return [];

        const flags = this.getIncludeFlags(include);
        const categoryIds = [...new Set(rows.map((row) => row.category_id))];
        const locationIds = [...new Set(rows.map((row) => row.category_location_id))];

        try {
            const [locations, products]: [LocationRow[], ProductViewRow[]] = await Promise.all([
                flags.location && locationIds.length > 0
                    ? this.db
                        .select()
                        .from(locationsTable)
                        .where(inArray(locationsTable.id, locationIds))
                    : Promise.resolve([] as LocationRow[]),
                flags.products
                    ? this.db
                        .select()
                        .from(productView)
                        .where(and(
                            inArray(productView.product_category_id, categoryIds),
                            sql`${productView.product_deleted_at} is null`,
                            sql`${productView.product_definition_deleted_at} is null`,
                        ))
                        .orderBy(asc(productView.product_definition_title))
                    : Promise.resolve([] as ProductViewRow[]),
            ]);

            const locationsById = new Map(locations.map((row) => [row.id, row]));
            const productsByCategoryId = new Map<string, ProductViewRow[]>();

            for (const row of products) {
                const existing = productsByCategoryId.get(row.product_category_id);
                if (existing) existing.push(row);
                else productsByCategoryId.set(row.product_category_id, [row]);
            }

            return rows.map((row) => ({
                ...row,
                location: flags.location
                    ? locationsById.get(row.category_location_id)
                    : undefined,
                products: flags.products ? productsByCategoryId.get(row.category_id) ?? [] : undefined,
            }));
        } catch (error) {
            throw new RepositoryError({
                message: "Failed to hydrate categories",
                cause: error,
            });
        }
    }

    async list(params: CategoryListParams): Promise<CategoryViewRowWithRelations[]> {
        const { limit, offset } = { ...params.pagination }
        const filters = this.buildFilters(params);

        const query = this.db
            .select()
            .from(categoryView)
            .where(and(...filters))
            .$dynamic();

        query.orderBy(...this.getOrderBy(params.order));

        if (typeof limit === "number") {
            query.limit(limit);
        }

        if (typeof offset === "number") {
            query.offset(offset);
        }

        const rows: CategoryViewRow[] = await query.execute();
        return this.hydrateRows(rows, params.include);
    }

    async count(params: CategoryListParams): Promise<number> {
        const filters = this.buildFilters(params);

        const result = await this.db
            .select({ count: sql<number>`count(*)::int` })
            .from(categoryView)
            .where(and(...filters));

        return Number(result[0]?.count ?? 0);
    }

    async getById(id: string, params?: CategoryGetParams): Promise<CategoryViewRowWithRelations | null> {
        const rows: CategoryViewRow[] = await this.db
            .select()
            .from(categoryView)
            .where(and(
                eq(categoryView.category_id, id),
                sql`${categoryView.category_deleted_at} is null`,
            ))
            .limit(1)

        if (rows.length === 0) return null;

        const hydrated = await this.hydrateRows(rows, params?.include);
        return hydrated[0] ?? null;
    }
}
