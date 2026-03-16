import { Injectable, Optional } from "@nestjs/common";
import { DatabaseService, type TxClient } from "@/database";
import {
    CategoryGetParams,
    CategoryListParams,
} from "@starter/types";
import {
    categoriesTable,
    CategoryInsert,
    CategoryUpdate,
    eq,
} from "@starter/database";
import { RepositoryError } from "@/common/repository-error";
import { definedFields } from "@/utils/defined-fields";
import { CategoryReadRepository } from "./category.read-repo";

@Injectable()
export class CategoryRepository {
    private readonly readRepo: CategoryReadRepository;

    constructor(
        private readonly database: DatabaseService,
        @Optional()
        private readonly txDb?: TxClient,
    ) {
        this.readRepo = new CategoryReadRepository(() => this.db);
    }

    private get db() { return this.txDb ?? this.database.getDb(); }

    async withTransaction<T>(work: (tx: TxClient) => Promise<T>): Promise<T> {
        return this.database.getDb().transaction(work);
    }

    forTransaction(txDb: TxClient): CategoryRepository {
        return new CategoryRepository(this.database, txDb);
    }

    async list(params: CategoryListParams) {
        return this.readRepo.list(params);
    }

    async count(params: CategoryListParams): Promise<number> {
        return this.readRepo.count(params);
    }

    async getById(id: string, params?: CategoryGetParams) {
        return this.readRepo.getById(id, params)
    }

    async create(input: CategoryInsert) {
        const [category] = await this.db
            .insert(categoriesTable)
            .values(input)
            .returning();

        if (!category) {
            throw new RepositoryError({ message: "Failed to create category" });
        }

        return category;
    }

    async update(id: string, input: CategoryUpdate) {
        const [category] = await this.db
            .update(categoriesTable)
            .set(definedFields(input))
            .where(eq(categoriesTable.id, id))
            .returning();

        return category;
    }

    async delete(id: string): Promise<void> {
        await this.db.delete(categoriesTable).where(eq(categoriesTable.id, id));
    }
}
