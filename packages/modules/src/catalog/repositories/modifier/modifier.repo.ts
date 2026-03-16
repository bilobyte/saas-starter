import { Injectable, Optional } from "@nestjs/common";
import { DatabaseService, type TxClient } from "@/database";
import {
    eq,
    ModifierInsert,
    modifierOptionsTable,
    ModifierOptionInsert,
    ModifierOptionUpdate,
    modifiersTable,
    ModifierUpdate,
} from "@starter/database";
import { ModifierListParams } from "@starter/types";
import { RepositoryError } from "@/common/repository-error";
import { definedFields } from "@/utils/defined-fields";
import { ModifierReadRepository } from "./modifier.read-repo";

@Injectable()
export class ModifierRepository {
    private readonly readRepo: ModifierReadRepository;

    constructor(
        private readonly database: DatabaseService,
        @Optional()
        private readonly txDb?: TxClient,
    ) {
        this.readRepo = new ModifierReadRepository(() => this.db);
    }

    private get db() { return this.txDb ?? this.database.getDb(); }

    async withTransaction<T>(work: (tx: TxClient) => Promise<T>): Promise<T> {
        return this.database.getDb().transaction(work);
    }

    forTransaction(txDb: TxClient): ModifierRepository {
        return new ModifierRepository(this.database, txDb);
    }

    async list(params: ModifierListParams) {
        return this.readRepo.list(params);
    }

    async count(params: ModifierListParams): Promise<number> {
        return this.readRepo.count(params);
    }

    async getById(id: string) {
        return this.readRepo.getById(id);
    }

    async create(input: ModifierInsert) {
        const [modifier] = await this.db
            .insert(modifiersTable)
            .values(input)
            .returning();

        if (!modifier) {
            throw new RepositoryError({ message: "Failed to create modifier" });
        }

        return modifier;
    }

    async update(id: string, input: ModifierUpdate) {
        const [modifier] = await this.db
            .update(modifiersTable)
            .set(definedFields(input))
            .where(eq(modifiersTable.id, id))
            .returning();

        return modifier;
    }

    async delete(id: string): Promise<void> {
        await this.db.delete(modifiersTable).where(eq(modifiersTable.id, id));
    }

    async createOptions(inputs: ModifierOptionInsert[]) {
        if (inputs.length === 0) return [];
        return this.db.insert(modifierOptionsTable).values(inputs).returning();
    }

    async updateOption(id: string, input: ModifierOptionUpdate) {
        const [option] = await this.db
            .update(modifierOptionsTable)
            .set(definedFields(input))
            .where(eq(modifierOptionsTable.id, id))
            .returning();

        return option;
    }

    async deleteOption(id: string): Promise<void> {
        await this.db.delete(modifierOptionsTable).where(eq(modifierOptionsTable.id, id));
    }
}
