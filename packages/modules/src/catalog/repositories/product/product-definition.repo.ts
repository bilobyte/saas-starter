import { Injectable, Optional } from "@nestjs/common";
import { DatabaseService, type TxClient } from "src/database";
import {
    and,
    eq,
    notInArray,
    ProductDefinitionInsert,
    productDefinitionsTable,
    ProductDefinitionModifierLinkInsert,
    productDefinitionModifierLinksTable,
    ProductDefinitionTagLinkInsert,
    productDefinitionTagLinksTable,
    ProductDefinitionUpdate,
    ProductVariantDefinitionInsert,
    ProductVariantDefinitionUpdate,
    sql,
    variantDefinitionsTable,
} from "@starter/database";
import { RepositoryError } from "@/common/repository-error";
import { definedFields } from "@/utils/defined-fields";
import { ProductDefinitionGetParams, ProductDefinitionListParams } from "@starter/types";
import { ProductDefinitionReadRepository } from "./product-definition.read-repo";

@Injectable()
export class ProductDefinitionRepository {
    private readonly readRepo: ProductDefinitionReadRepository;

    constructor(
        private readonly database: DatabaseService,
        @Optional()
        private readonly txDb?: TxClient,
    ) {
        this.readRepo = new ProductDefinitionReadRepository(() => this.db);
    }

    private get db() { return this.txDb ?? this.database.getDb(); }

    async withTransaction<T>(work: (tx: TxClient) => Promise<T>): Promise<T> {
        return this.database.getDb().transaction(work);
    }

    forTransaction(txDb: TxClient): ProductDefinitionRepository {
        return new ProductDefinitionRepository(this.database, txDb);
    }

    async list(params: ProductDefinitionListParams) {
        return this.readRepo.list(params);
    }

    async count(params: ProductDefinitionListParams): Promise<number> {
        return this.readRepo.count(params);
    }

    async getById(id: string, params?: ProductDefinitionGetParams) {
        return this.readRepo.getById(id, params);
    }

    async create(input: ProductDefinitionInsert) {
        const [productDefinition] = await this.db
            .insert(productDefinitionsTable)
            .values(input)
            .returning();

        if (!productDefinition) {
            throw new RepositoryError({ message: "Failed to create product definition" });
        }

        return productDefinition;
    }

    async update(id: string, input: ProductDefinitionUpdate) {
        const [productDefinition] = await this.db
            .update(productDefinitionsTable)
            .set(definedFields(input))
            .where(eq(productDefinitionsTable.id, id))
            .returning();

        return productDefinition;
    }

    async delete(id: string): Promise<void> {
        await this.db
            .delete(productDefinitionsTable)
            .where(eq(productDefinitionsTable.id, id));
    }

    async listVariantsByProductDefinition(productDefinitionId: string) {
        return this.readRepo.listVariantsByProductDefinition(productDefinitionId);
    }

    async getVariantById(id: string) {
        return this.readRepo.getVariantById(id);
    }

    async createVariants(inputs: ProductVariantDefinitionInsert[]) {
        if (inputs.length === 0) return [];
        return this.db.insert(variantDefinitionsTable).values(inputs).returning();
    }

    async updateVariant(id: string, input: ProductVariantDefinitionUpdate) {
        const [variantDefinition] = await this.db
            .update(variantDefinitionsTable)
            .set(definedFields(input))
            .where(eq(variantDefinitionsTable.id, id))
            .returning();

        return variantDefinition;
    }

    async deleteVariant(id: string) {
        await this.db.delete(variantDefinitionsTable).where(eq(variantDefinitionsTable.id, id));
    }

    async resetVariantsDefault(productDefinitionId: string) {
        await this.db
            .update(variantDefinitionsTable)
            .set({ is_default: false })
            .where(eq(variantDefinitionsTable.product_definition_id, productDefinitionId));
    }

    async deleteVariantsNotIn(productDefinitionId: string, keepIds: string[]) {
        const filters = [eq(variantDefinitionsTable.product_definition_id, productDefinitionId)];
        if (keepIds.length > 0) {
            filters.push(notInArray(variantDefinitionsTable.id, keepIds));
        }
        await this.db.delete(variantDefinitionsTable).where(and(...filters));
    }

    async upsertVariants(variants: ProductVariantDefinitionInsert[]) {
        if (variants.length === 0) return [];

        return this.db.insert(variantDefinitionsTable)
            .values(variants)
            .onConflictDoUpdate({
                target: variantDefinitionsTable.id,
                set: {
                    title: sql`excluded.title`,
                    is_default: sql`excluded.is_default`,
                    is_active: sql`excluded.is_active`,
                    price_id: sql`excluded.price_id`,
                    updated_at: new Date(),
                },
            })
            .returning();
    }

    async deleteModifierLinksNotIn(productDefinitionId: string, keepModifierDefinitionIds: string[]) {
        const filters = [
            eq(productDefinitionModifierLinksTable.product_definition_id, productDefinitionId),
        ];
        if (keepModifierDefinitionIds.length > 0) {
            filters.push(
                notInArray(
                    productDefinitionModifierLinksTable.modifier_definition_id,
                    keepModifierDefinitionIds,
                ),
            );
        }
        await this.db.delete(productDefinitionModifierLinksTable).where(and(...filters));
    }

    async upsertModifierLinks(links: ProductDefinitionModifierLinkInsert[]) {
        if (links.length === 0) return [];

        return this.db.insert(productDefinitionModifierLinksTable)
            .values(links)
            .onConflictDoUpdate({
                target: [
                    productDefinitionModifierLinksTable.modifier_definition_id,
                    productDefinitionModifierLinksTable.product_definition_id,
                ],
                set: {
                    position: sql`excluded.position`,
                    updated_at: new Date(),
                },
            })
            .returning();
    }

    async deleteTagLinksNotIn(productDefinitionId: string, keepTagIds: string[]) {
        const filters = [
            eq(productDefinitionTagLinksTable.product_definition_id, productDefinitionId),
        ];
        if (keepTagIds.length > 0) {
            filters.push(notInArray(productDefinitionTagLinksTable.tag_id, keepTagIds));
        }
        await this.db.delete(productDefinitionTagLinksTable).where(and(...filters));
    }

    async upsertTagLinks(links: ProductDefinitionTagLinkInsert[]) {
        if (links.length === 0) return [];

        return this.db.insert(productDefinitionTagLinksTable)
            .values(links)
            .onConflictDoUpdate({
                target: [
                    productDefinitionTagLinksTable.product_definition_id,
                    productDefinitionTagLinksTable.tag_id,
                ],
                set: {
                    position: sql`excluded.position`,
                    updated_at: new Date(),
                },
            })
            .returning();
    }
}
