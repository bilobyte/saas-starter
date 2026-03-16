import { Injectable, Optional } from "@nestjs/common";
import { DatabaseService, type TxClient } from "@/database";
import {
    eq,
    ModifierDefinitionInsert,
    modifierDefinitionsTable,
    ModifierDefinitionUpdate,
    ModifierOptionDefinitionInsert,
    modifierOptionDefinitionsTable,
    ModifierOptionDefinitionUpdate,
} from "@starter/database";
import { RepositoryError } from "@/common/repository-error";
import { definedFields } from "@/utils/defined-fields";
import {
    ModifierDefinitionListParams,
    ModifierDefinitionReadRepository,
} from "./modifier-definition.read-repo";

@Injectable()
export class ModifierDefinitionRepository {
    private readonly readRepo: ModifierDefinitionReadRepository;

    constructor(
        private readonly database: DatabaseService,
        @Optional()
        private readonly txDb?: TxClient,
    ) {
        this.readRepo = new ModifierDefinitionReadRepository(() => this.db);
    }

    private get db() { return this.txDb ?? this.database.getDb(); }

    async withTransaction<T>(work: (tx: TxClient) => Promise<T>): Promise<T> {
        return this.database.getDb().transaction(work);
    }

    forTransaction(txDb: TxClient): ModifierDefinitionRepository {
        return new ModifierDefinitionRepository(this.database, txDb);
    }

    async list(params: ModifierDefinitionListParams = {}) {
        return this.readRepo.list(params);
    }

    async count(params: ModifierDefinitionListParams = {}): Promise<number> {
        return this.readRepo.count(params);
    }

    async getById(id: string) {
        return this.readRepo.getById(id);
    }

    async create(input: ModifierDefinitionInsert) {
        const [modifierDefinition] = await this.db
            .insert(modifierDefinitionsTable)
            .values(input)
            .returning();

        if (!modifierDefinition) {
            throw new RepositoryError({ message: "Failed to create modifier definition" });
        }

        return modifierDefinition;
    }

    async update(id: string, input: ModifierDefinitionUpdate) {
        const [modifierDefinition] = await this.db
            .update(modifierDefinitionsTable)
            .set(definedFields(input))
            .where(eq(modifierDefinitionsTable.id, id))
            .returning();

        return modifierDefinition;
    }

    async delete(id: string): Promise<void> {
        await this.db.delete(modifierDefinitionsTable).where(eq(modifierDefinitionsTable.id, id));
    }

    async createOptionDefinitions(inputs: ModifierOptionDefinitionInsert[]) {
        if (inputs.length === 0) return [];
        return this.db.insert(modifierOptionDefinitionsTable).values(inputs).returning();
    }

    async updateOptionDefinition(id: string, input: ModifierOptionDefinitionUpdate) {
        const [optionDefinition] = await this.db
            .update(modifierOptionDefinitionsTable)
            .set(definedFields(input))
            .where(eq(modifierOptionDefinitionsTable.id, id))
            .returning();

        return optionDefinition;
    }

    async deleteOptionDefinition(id: string): Promise<void> {
        await this.db.delete(modifierOptionDefinitionsTable).where(eq(modifierOptionDefinitionsTable.id, id));
    }
}
