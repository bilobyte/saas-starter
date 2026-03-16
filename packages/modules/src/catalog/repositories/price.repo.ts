import { DatabaseService } from "@/database/database.service";
import { Injectable, Optional } from "@nestjs/common";
import { eq, inArray, PriceAdjustmentInsert, priceAdjustmentsTable, PriceAdjustmentUpdate, PriceInsert, pricesTable, PriceUpdate } from "@starter/database";
import { type TxClient } from "@/database";

@Injectable()
export class PriceRepository {
    constructor(
        private readonly database: DatabaseService,
        @Optional()
        private readonly txDb?: TxClient,
    ) { }

    private get db() { return this.txDb ?? this.database.getDb(); }

    forTransaction(tx: TxClient): PriceRepository {
        return new PriceRepository(this.database, tx);
    }

    async create(input: PriceInsert) {
        const [price] = await this.db.insert(pricesTable).values(input).returning();
        return price;
    }

    async update(id: string, input: PriceUpdate) {
        const [price] = await this.db.update(pricesTable).set(input).where(eq(pricesTable.id, id)).returning();
        return price;
    }

    async delete(id: string) {
        await this.db.delete(pricesTable).where(eq(pricesTable.id, id));
    }

    async getById(id: string) {
        const price = await this.db.query.pricesTable.findFirst({
            where: eq(pricesTable.id, id)
        });
        return price;
    }

    async listByIds(ids: string[]) {
        if (ids.length === 0) return [];

        return this.db.query.pricesTable.findMany({
            where: inArray(pricesTable.id, ids),
        });
    }

    async createPriceAdjustment(input: PriceAdjustmentInsert) {
        const [priceAdjustment] = await this.db.insert(priceAdjustmentsTable).values(input).returning();
        return priceAdjustment;
    }

    async updatePriceAdjustment(id: string, input: PriceAdjustmentUpdate) {
        const [priceAdjustment] = await this.db.update(priceAdjustmentsTable).set(input).where(eq(priceAdjustmentsTable.id, id)).returning();
        return priceAdjustment;
    }

    async deletePriceAdjustment(id: string) {
        await this.db.delete(priceAdjustmentsTable).where(eq(priceAdjustmentsTable.id, id));
    }

    async getPriceAdjustmentById(id: string) {
        const priceAdjustment = await this.db.query.priceAdjustmentsTable.findFirst({
            where: eq(priceAdjustmentsTable.id, id)
        });
        return priceAdjustment;
    }

    async listPriceAdjustments(params: any) {
        const { managed_by, location_id } = params;
        const priceAdjustments = await this.db.query.priceAdjustmentsTable.findMany();
        return priceAdjustments;
    }
}
