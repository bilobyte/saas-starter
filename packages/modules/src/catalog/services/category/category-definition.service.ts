import { Injectable, NotFoundException } from "@nestjs/common";
import { normalizePaginationParams } from "@/common/pagination";
import type {
    CategoryDefinitionCreateInput,
    CategoryDefinitionDto,
    CategoryDefinitionGetParams,
    CategoryDefinitionListParams,
    CategoryDefinitionUpdateInput,
    PaginatedResponse,
} from "@starter/types";
import { CategoryDefinitionRepository } from "../../repositories/category/category-definition.repo";
import { TxClient } from "@/database";
import { toCategoryDefinitionDto } from "./category-definition.mappers";

@Injectable()
export class CategoryDefinitionService {
    constructor(private readonly repo: CategoryDefinitionRepository) { }

    async list(
        params: CategoryDefinitionListParams,
    ): Promise<PaginatedResponse<{ category_definitions: CategoryDefinitionDto[] }>> {
        const { limit, offset } = normalizePaginationParams({
            limit: params.pagination?.limit,
            offset: params.pagination?.offset,
        });

        const normalizedParams: CategoryDefinitionListParams = {
            ...params,
            pagination: {
                limit,
                offset,
            }
        };

        const [rows, total] = await Promise.all([
            this.repo.list(normalizedParams),
            this.repo.count(normalizedParams),
        ]);

        return {
            category_definitions: rows.map(toCategoryDefinitionDto),
            total,
            limit,
            offset,
        };
    }

    async getById(
        id: string,
        params: CategoryDefinitionGetParams = {},
    ): Promise<CategoryDefinitionDto> {
        const row = await this.repo.getById(id, params);
        if (!row) {
            throw new NotFoundException(`Category definition ${id} not found`);
        }

        return toCategoryDefinitionDto(row);
    }

    async create(input: CategoryDefinitionCreateInput, tx?: TxClient): Promise<CategoryDefinitionDto> {
        const categoryDefinition = await this.repo.create({
            managed_by: input.managed_by,
            owner_location_id: input.owner_location_id ?? null,
            name: input.name,
            kind: input.kind,
        });

        const row = await this.repo.getById(categoryDefinition.id, { include: ["*"] });
        if (!row) {
            throw new NotFoundException(
                `Category definition ${categoryDefinition.id} not found`,
            );
        }

        return toCategoryDefinitionDto(row);
    }

    async update(
        id: string,
        input: CategoryDefinitionUpdateInput,
    ): Promise<CategoryDefinitionDto> {
        const current = await this.repo.getById(id);
        if (!current) {
            throw new NotFoundException(`Category definition ${id} not found`);
        }

        await this.repo.update(id, {
            name: input.name,
            kind: input.kind,
        });

        const row = await this.repo.getById(id, { include: ["*"] });
        if (!row) {
            throw new NotFoundException(`Category definition ${id} not found`);
        }

        return toCategoryDefinitionDto(row);
    }

    async delete(id: string): Promise<void> {
        await this.repo.delete(id);
    }

    private runInTx<T>(tx: TxClient | undefined, fn: (t: TxClient) => Promise<T>): Promise<T> {
        if (tx) return fn(tx);
        return this.repo.withTransaction(fn);
    }
}
