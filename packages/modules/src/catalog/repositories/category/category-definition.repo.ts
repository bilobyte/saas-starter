import { Injectable, Optional } from "@nestjs/common";
import { DatabaseService, type TxClient } from "@/database";
import {
    categoryDefinitionsTable,
    CategoryDefinitionInsert,
    CategoryDefinitionUpdate,
    eq,
} from "@starter/database";
import {
    CategoryDefinitionGetParams,
    CategoryDefinitionListParams,
} from "@starter/types";
import { RepositoryError } from "@/common/repository-error";
import { definedFields } from "@/utils/defined-fields";
import { CategoryDefinitionReadRepository } from "./category-definition.read-repo";

@Injectable()
export class CategoryDefinitionRepository {
    private readonly readRepo: CategoryDefinitionReadRepository;

    constructor(
        private readonly database: DatabaseService,
        @Optional()
        private readonly txDb?: TxClient,
    ) {
        this.readRepo = new CategoryDefinitionReadRepository(() => this.db);
    }

    private get db() { return this.txDb ?? this.database.getDb(); }

    async withTransaction<T>(work: (tx: TxClient) => Promise<T>): Promise<T> {
        return this.database.getDb().transaction(work);
    }

    forTransaction(txDb: TxClient): CategoryDefinitionRepository {
        return new CategoryDefinitionRepository(this.database, txDb);
    }

    async list(params: CategoryDefinitionListParams) {
        return this.readRepo.list(params);
    }

    async count(params: CategoryDefinitionListParams): Promise<number> {
        return this.readRepo.count(params);
    }

    async getById(id: string, params?: CategoryDefinitionGetParams) {
        return this.readRepo.getById(id, params);
    }

    async create(input: CategoryDefinitionInsert) {
        const [categoryDefinition] = await this.db
            .insert(categoryDefinitionsTable)
            .values(input)
            .returning();

        if (!categoryDefinition) {
            throw new RepositoryError({ message: "Failed to create category definition" });
        }

        return categoryDefinition;
    }

    async update(id: string, input: CategoryDefinitionUpdate) {
        const [categoryDefinition] = await this.db
            .update(categoryDefinitionsTable)
            .set(definedFields(input))
            .where(eq(categoryDefinitionsTable.id, id))
            .returning();

        return categoryDefinition;
    }

    async delete(id: string): Promise<void> {
        await this.db.delete(categoryDefinitionsTable).where(eq(categoryDefinitionsTable.id, id));
    }
}
