import { Injectable, NotFoundException } from "@nestjs/common";
import type {
    CategoryCreateInput,
    CategoryDto,
    CategoryGetParams,
    CategoryListParams,
    CategoryUpdateInput,
} from "@starter/types";
import { CategoryRepository } from "../../repositories/category/category.repo";
import { toCategoryDto } from "./category.mappers";
import { TxClient } from "@/database";
import { CategoryDefinitionRepository } from "@/catalog/repositories";

@Injectable()
export class CategoryService {
    constructor(
        private readonly repo: CategoryRepository,
        private readonly categoryDefinitionRep: CategoryDefinitionRepository,
    ) { }

    async list(params: CategoryListParams): Promise<CategoryDto[]> {
        const rows = await this.repo.list(params);
        return rows.map(toCategoryDto);
    }

    async count(params: CategoryListParams): Promise<number> {
        return this.repo.count(params);
    }

    async getById(id: string, params: CategoryGetParams = {}): Promise<CategoryDto> {
        const row = await this.repo.getById(id, params);
        if (!row) {
            throw new NotFoundException(`Category ${id} not found`);
        }

        return toCategoryDto(row);
    }

    async create(input: CategoryCreateInput): Promise<CategoryDto> {
        return this.runInTx(undefined, async (tx) => {
            const defRepo = this.categoryDefinitionRep.forTransaction(tx)
            const catRepo = this.repo.forTransaction(tx)

            const categoryDefinition = await defRepo.create({
                name: input.name,
                kind: input.kind,
                managed_by: "location",
                owner_location_id: input.location_id,
            });

            const category = await catRepo.create({
                category_definition_id: categoryDefinition.id,
                location_id: input.location_id,
                visibility: input.visibility ?? "visible",
                position: input.position ?? "0",
            });

            const row = await catRepo.getById(category.id, { include: ["*"] });
            if (!row) {
                throw new NotFoundException(`Category ${category.id} not found`);
            }

            return toCategoryDto(row);
        })
    }

    async update(id: string, input: CategoryUpdateInput): Promise<CategoryDto> {
        const current = await this.repo.getById(id);
        if (!current) {
            throw new NotFoundException(`Category ${id} not found`);
        }
        const categoryDefinition = await this.categoryDefinitionRep.getById(current.category_definition_id)
        if (!categoryDefinition) {
            throw new NotFoundException(`Category definition ${current.category_definition_id} not found`);
        }

        return this.runInTx(undefined, async (tx) => {
            const defRepo = this.categoryDefinitionRep.forTransaction(tx)
            const catRepo = this.repo.forTransaction(tx)
            const defId = current.category_definition_id

            const updatedDef = await defRepo.update(defId, {
                name: input.name,
                kind: input.kind
            })

            const updated = await catRepo.update(id, {
                visibility: input.visibility,
                position: input.position,
            })

            const row = await catRepo.getById(id);
            if (!row) {
                throw new NotFoundException(`Category ${id} not found`);
            }

            return toCategoryDto(row);
        })
    }

    async instantiateFromDefinition(
        definitionId: string,
        locationId: string,
        tx?: TxClient,
    ): Promise<CategoryDto> {
        const fn = async (t: TxClient) => {
            const catRepo = this.repo.forTransaction(t);
            const category = await catRepo.create({
                category_definition_id: definitionId,
                location_id: locationId,
                visibility: "visible",
                position: "0",
            });
            const row = await catRepo.getById(category.id, { include: ["*"] });
            if (!row) {
                throw new NotFoundException(`Category ${category.id} not found`);
            }
            return toCategoryDto(row);
        };
        return tx ? fn(tx) : this.runInTx(undefined, fn);
    }

    async delete(id: string): Promise<void> {
        await this.repo.delete(id);
    }

    private runInTx<T>(tx: TxClient | undefined, fn: (t: TxClient) => Promise<T>): Promise<T> {
        if (tx) return fn(tx);
        return this.repo.withTransaction(fn);
    }
}
