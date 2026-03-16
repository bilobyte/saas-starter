import { RepositoryError } from "@/common/repository-error";
import { DBExecutor } from "@/database";
import { ModifierListParams } from "@starter/types";
import {
    and,
    asc,
    desc,
    eq,
    inArray,
    modifierOptionView,
    ModifierOptionViewRow,
    modifierView,
    ModifierViewRow,
    sql,
} from "@starter/database";
import { ModifierViewRowWithRelations } from "./modifier.types";

export class ModifierReadRepository {
    constructor(private readonly getDb: () => DBExecutor) {}

    private get db() { return this.getDb(); }

    private buildFilters(params: ModifierListParams) {
        const filter = params.filter;
        const filters = [sql`${modifierView.modifier_deleted_at} is null`];

        if (filter?.location_id) {
            filters.push(eq(modifierView.modifier_location_id, filter.location_id));
        }

        if (filter?.managed_by) {
            filters.push(
                eq(modifierView.modifier_definition_managed_by, filter.managed_by),
            );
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
                return [direction(modifierView.modifier_created_at)] as const;
            case "updated_at":
                return [direction(modifierView.modifier_updated_at)] as const;
            case "product_count":
                return [direction(modifierView.product_count)] as const;
            case "name":
            default:
                return [direction(modifierView.modifier_definition_name)] as const;
        }
    }

    private async hydrateRows(rows: ModifierViewRow[]): Promise<ModifierViewRowWithRelations[]> {
        if (rows.length === 0) return [];

        const modifierIds = [...new Set(rows.map((row) => row.modifier_id))];

        try {
            const options: ModifierOptionViewRow[] = await this.db
                .select()
                .from(modifierOptionView)
                .where(and(
                    inArray(modifierOptionView.modifier_id, modifierIds),
                    sql`${modifierOptionView.modifier_option_deleted_at} is null`,
                    sql`${modifierOptionView.modifier_option_definition_deleted_at} is null`,
                ))
                .orderBy(asc(modifierOptionView.position));

            const optionsByModifierId = new Map<string, ModifierOptionViewRow[]>();
            for (const row of options) {
                const existing = optionsByModifierId.get(row.modifier_id);
                if (existing) existing.push(row);
                else optionsByModifierId.set(row.modifier_id, [row]);
            }

            return rows.map((row) => ({
                ...row,
                options: optionsByModifierId.get(row.modifier_id) ?? [],
            }));
        } catch (error) {
            throw new RepositoryError({
                message: "Failed to hydrate modifiers",
                cause: error,
            });
        }
    }

    async list(params: ModifierListParams): Promise<ModifierViewRowWithRelations[]> {
        const { limit, offset } = { ...params.pagination }
        const filters = this.buildFilters(params);

        const query = this.db
            .select()
            .from(modifierView)
            .where(and(...filters))
            .$dynamic();

        query.orderBy(...this.getOrderBy(params.order));

        if (typeof limit === "number") {
            query.limit(limit);
        }

        if (typeof offset === "number") {
            query.offset(offset);
        }

        const rows: ModifierViewRow[] = await query.execute();
        return this.hydrateRows(rows);
    }

    async count(params: ModifierListParams): Promise<number> {
        const filters = this.buildFilters(params);

        const result = await this.db
            .select({ count: sql<number>`count(*)::int` })
            .from(modifierView)
            .where(and(...filters));

        return Number(result[0]?.count ?? 0);
    }

    async getById(id: string): Promise<ModifierViewRowWithRelations | null> {
        const rows: ModifierViewRow[] = await this.db
            .select()
            .from(modifierView)
            .where(and(
                eq(modifierView.modifier_id, id),
                sql`${modifierView.modifier_deleted_at} is null`,
            ))
            .limit(1);

        if (rows.length === 0) return null;

        const hydrated = await this.hydrateRows(rows);
        return hydrated[0] ?? null;
    }
}
