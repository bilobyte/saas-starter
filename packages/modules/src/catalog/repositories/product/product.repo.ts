import { Injectable, Optional } from "@nestjs/common";
import { DatabaseService, type TxClient } from "src/database";
import {
    productsTable,
    variantsTable,
    eq,
    and,
    notInArray,
    sql,
    ProductInsert,
    ProductVariantInsert,
    ProductVariantUpdate,
    ProductUpdate,
} from "@starter/database";
import { RepositoryError } from "@/common/repository-error";
import { definedFields } from "@/utils/defined-fields";
import { ProductReadRepository } from "./product.read-repo";

@Injectable()
export class ProductRepository {
    private readonly readRepo: ProductReadRepository;

    constructor(
        private readonly database: DatabaseService,
        @Optional()
        private readonly txDb?: TxClient,
    ) {
        this.readRepo = new ProductReadRepository(() => this.db);
    }

    private get db() { return this.txDb ?? this.database.getDb(); }

    async withTransaction<T>(work: (tx: TxClient) => Promise<T>): Promise<T> {
        return this.database.getDb().transaction(work);
    }

    forTransaction(txDb: TxClient): ProductRepository {
        return new ProductRepository(this.database, txDb);
    }

    async list(params: import("@starter/types").ProductListParams) {
        return this.readRepo.list(params);
    }

    async count(params: import("@starter/types").ProductListParams): Promise<number> {
        return this.readRepo.count(params);
    }

    async getById(id: string, params?: import("@starter/types").ProductGetParams) {
        return this.readRepo.getById(id, params);
    }

    async create(input: ProductInsert) {
        const [product] = await this.db
            .insert(productsTable)
            .values(input)
            .returning();

        if (!product) {
            throw new RepositoryError({ message: "Failed to create product" });
        }

        return product;
    }

    async update(id: string, input: ProductUpdate) {
        const [product] = await this.db
            .update(productsTable)
            .set(definedFields(input))
            .where(eq(productsTable.id, id))
            .returning();

        return product;
    }

    async delete(id: string): Promise<void> {
        await this.db
            .delete(productsTable)
            .where(eq(productsTable.id, id));
    }

    async listVariantsByProduct(productId: string) {
        return this.readRepo.listVariantsByProduct(productId);
    }

    async getVariantById(id: string) {
        return this.readRepo.getVariantById(id);
    }

    async createVariants(inputs: ProductVariantInsert[]) {
        if (inputs.length === 0) return [];
        return this.db.insert(variantsTable).values(inputs).returning();
    }

    async updateVariant(id: string, input: ProductVariantUpdate) {
        const [variant] = await this.db
            .update(variantsTable)
            .set(definedFields(input))
            .where(eq(variantsTable.id, id))
            .returning();

        return variant;
    }

    async deleteVariant(id: string) {
        await this.db.delete(variantsTable).where(eq(variantsTable.id, id));
    }

    async resetVariantsDefault(productId: string) {
        await this.db
            .update(variantsTable)
            .set({ is_default: false })
            .where(eq(variantsTable.product_id, productId));
    }

    async deleteVariantsNotIn(productId: string, keepIds: string[]) {
        const filters = [eq(variantsTable.product_id, productId)];
        if (keepIds.length > 0) {
            filters.push(notInArray(variantsTable.id, keepIds));
        }
        await this.db.delete(variantsTable).where(and(...filters));
    }

    async upsertVariants(variants: ProductVariantInsert[]) {
        if (variants.length === 0) return [];

        return this.db.insert(variantsTable)
            .values(variants)
            .onConflictDoUpdate({
                target: variantsTable.id,
                set: {
                    is_default: sql`excluded.is_default`,
                    is_active: sql`excluded.is_active`,
                    sku: sql`excluded.sku`,
                    price_override_id: sql`excluded.price_override_id`,
                    updated_at: new Date(),
                },
            })
            .returning();
    }
}