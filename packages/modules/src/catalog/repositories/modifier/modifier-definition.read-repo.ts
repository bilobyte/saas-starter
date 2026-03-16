import { RepositoryError } from "@/common/repository-error";
import { DBExecutor } from "@/database";
import {
    and,
    asc,
    desc,
    eq,
    inArray,
    modifierDefinitionsTable,
    ModifierDefinitionRow,
    modifierOptionDefinitionsTable,
    ModifierOptionDefinitionRow,
    sql,
} from "@starter/database";
import { ModifierDefinitionRowWithRelations } from "./modifier.types";

export type ModifierDefinitionListParams = {
    limit?: number;
    offset?: number;
    order?: string;
    filter?: {
        modifier_definition_id?: string;
        managed_by?: ModifierDefinitionRow["managed_by"];
    };
    pagination?: {
        limit?: number;
        offset?: number;
        order?: string;
    };
};

export class ModifierDefinitionReadRepository {
    constructor(private readonly getDb: () => DBExecutor) {}

    private get db() { return this.getDb(); }

    private buildFilters(params: ModifierDefinitionListParams) {
        const filter = params.filter;
        const filters = [sql`${modifierDefinitionsTable.deleted_at} is null`];

        if (filter?.modifier_definition_id) {
            filters.push(eq(modifierDefinitionsTable.id, filter.modifier_definition_id));
        }

        if (filter?.managed_by) {
            filters.push(eq(modifierDefinitionsTable.managed_by, filter.managed_by));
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
                return [direction(modifierDefinitionsTable.created_at)] as const;
            case "updated_at":
                return [direction(modifierDefinitionsTable.updated_at)] as const;
            case "name":
            default:
                return [direction(modifierDefinitionsTable.name)] as const;
        }
    }

    private async hydrateRows(
        rows: ModifierDefinitionRow[],
    ): Promise<ModifierDefinitionRowWithRelations[]> {
        if (rows.length === 0) return [];

        const modifierDefinitionIds = [...new Set(rows.map((row) => row.id))];

        try {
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
                option_definitions: optionDefinitionsByModifierId.get(row.id) ?? [],
            }));
        } catch (error) {
            throw new RepositoryError({
                message: "Failed to hydrate modifier definitions",
                cause: error,
            });
        }
    }

    async list(params: ModifierDefinitionListParams = {}): Promise<ModifierDefinitionRowWithRelations[]> {
        const { limit, offset } = { ...params.pagination }
        const filters = this.buildFilters(params);

        const query = this.db
            .select()
            .from(modifierDefinitionsTable)
            .where(and(...filters))
            .$dynamic();

        query.orderBy(...this.getOrderBy(params.order));

        if (typeof limit === "number") {
            query.limit(limit);
        }

        if (typeof offset === "number") {
            query.offset(offset);
        }

        const rows: ModifierDefinitionRow[] = await query.execute();
        return this.hydrateRows(rows);
    }

    async count(params: ModifierDefinitionListParams = {}): Promise<number> {
        const filters = this.buildFilters(params);

        const result = await this.db
            .select({ count: sql<number>`count(*)::int` })
            .from(modifierDefinitionsTable)
            .where(and(...filters));

        return Number(result[0]?.count ?? 0);
    }

    async getById(id: string): Promise<ModifierDefinitionRowWithRelations | null> {
        const rows: ModifierDefinitionRow[] = await this.db
            .select()
            .from(modifierDefinitionsTable)
            .where(and(
                eq(modifierDefinitionsTable.id, id),
                sql`${modifierDefinitionsTable.deleted_at} is null`,
            ))
            .limit(1);

        if (rows.length === 0) return null;

        const hydrated = await this.hydrateRows(rows);
        return hydrated[0] ?? null;
    }
}
