import { RepositoryError } from "@/common/repository-error";
import { DBExecutor } from "@/database";
import { CategoryDefinitionGetParams, CategoryDefinitionListParams } from "@starter/types";
import {
    and,
    asc,
    categoryDefinitionsTable,
    CategoryDefinitionRow,
    desc,
    eq,
    inArray,
    locationsTable,
    LocationRow,
    ProductDefinitionRow,
    productDefinitionsTable,
    sql,
} from "@starter/database";
import { CategoryDefinitionRowWithRelations } from "./category.types";

type CategoryDefinitionInclude = NonNullable<CategoryDefinitionListParams["include"]>[number];

export class CategoryDefinitionReadRepository {
    constructor(private readonly getDb: () => DBExecutor) { }

    private get db() { return this.getDb(); }

    private getIncludeFlags(include?: CategoryDefinitionInclude[]) {
        const includeAll = include?.includes("*");

        return {
            product_definitions: Boolean(includeAll || include?.includes("product_definitions")),
            location: Boolean(includeAll || include?.includes("location")),
        };
    }

    private buildFilters(params: CategoryDefinitionListParams) {
        const filter = params.filter;
        const filters = [sql`${categoryDefinitionsTable.deleted_at} is null`];

        if (filter?.category_definition_id) {
            filters.push(eq(categoryDefinitionsTable.id, filter.category_definition_id));
        }

        if (filter?.managed_by) {
            filters.push(eq(categoryDefinitionsTable.managed_by, filter.managed_by));
        }

        return filters;
    }

    private getOrderBy(order?: string) {
        const normalized = order?.trim();
        const isDesc = Boolean(normalized?.startsWith("-"));
        const key = (isDesc ? normalized?.slice(1) : normalized) || "name";
        const direction = isDesc ? desc : asc;

        switch (key) {
            case "created_at":
                return [direction(categoryDefinitionsTable.created_at)] as const;
            case "updated_at":
                return [direction(categoryDefinitionsTable.updated_at)] as const;
            case "kind":
                return [direction(categoryDefinitionsTable.kind)] as const;
            case "name":
            default:
                return [direction(categoryDefinitionsTable.name)] as const;
        }
    }

    private async hydrateRows(
        rows: CategoryDefinitionRow[],
        include?: CategoryDefinitionInclude[],
        withDeleted?: boolean // todo
    ): Promise<CategoryDefinitionRowWithRelations[]> {
        if (rows.length === 0) return [];

        const flags = this.getIncludeFlags(include);
        const categoryDefinitionIds = [...new Set(rows.map((row) => row.id))];
        const ownerLocationIds = [
            ...new Set(rows.map((row) => row.owner_location_id).filter((id): id is string => Boolean(id))),
        ];

        try {
            const [locations, productDefinitions]: [LocationRow[], ProductDefinitionRow[]] =
                await Promise.all([
                    flags.location && ownerLocationIds.length > 0
                        ? this.db
                            .select()
                            .from(locationsTable)
                            .where(inArray(locationsTable.id, ownerLocationIds))
                        : Promise.resolve([] as LocationRow[]),
                    flags.product_definitions
                        ? this.db
                            .select()
                            .from(productDefinitionsTable)
                            .where(and(
                                inArray(
                                    productDefinitionsTable.category_definition_id,
                                    categoryDefinitionIds,
                                ),
                                sql`${productDefinitionsTable.deleted_at} is null`,
                            ))
                            .orderBy(asc(productDefinitionsTable.title))
                        : Promise.resolve([] as ProductDefinitionRow[]),
                ]);

            const locationsById = new Map(locations.map((row) => [row.id, row]));
            const productDefinitionsByCategoryId = new Map<string, ProductDefinitionRow[]>();

            for (const row of productDefinitions) {
                const existing = productDefinitionsByCategoryId.get(row.category_definition_id);
                if (existing) existing.push(row);
                else productDefinitionsByCategoryId.set(row.category_definition_id, [row]);
            }

            return rows.map((row) => ({
                ...row,
                location: flags.location && row.owner_location_id
                    ? locationsById.get(row.owner_location_id)
                    : undefined,
                product_definitions: flags.product_definitions
                    ? productDefinitionsByCategoryId.get(row.id) ?? []
                    : undefined,
            }));
        } catch (error) {
            throw new RepositoryError({
                message: "Failed to hydrate category definitions",
                cause: error,
            });
        }
    }

    async list(params: CategoryDefinitionListParams): Promise<CategoryDefinitionRowWithRelations[]> {
        const { limit, offset } = { ...params.pagination }
        const filters = this.buildFilters(params);

        const query = this.db
            .select()
            .from(categoryDefinitionsTable)
            .where(and(...filters))
            .$dynamic();

        query.orderBy(...this.getOrderBy(params.order));

        if (typeof limit === "number") {
            query.limit(limit);
        }

        if (typeof offset === "number") {
            query.offset(offset);
        }

        const rows: CategoryDefinitionRow[] = await query.execute();
        return this.hydrateRows(rows, params.include, params.withDeleted);
    }

    async count(params: CategoryDefinitionListParams): Promise<number> {
        const filters = this.buildFilters(params);

        const result = await this.db
            .select({ count: sql<number>`count(*)::int` })
            .from(categoryDefinitionsTable)
            .where(and(...filters));

        return Number(result[0]?.count ?? 0);
    }

    async getById(id: string, params?: CategoryDefinitionGetParams): Promise<CategoryDefinitionRowWithRelations | null> {
        const rows: CategoryDefinitionRow[] = await this.db
            .select()
            .from(categoryDefinitionsTable)
            .where(and(
                eq(categoryDefinitionsTable.id, id),
                sql`${categoryDefinitionsTable.deleted_at} is null`,
            ))
            .limit(1);

        if (rows.length === 0) return null;

        const hydrated = await this.hydrateRows(rows, params?.include);
        return hydrated[0] ?? null;
    }
}