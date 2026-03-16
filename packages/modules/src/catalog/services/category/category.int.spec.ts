import { randomUUID } from "node:crypto";
import { NotFoundException } from "@nestjs/common";
import {
    categoriesTable,
    categoryDefinitionsTable,
    eq,
} from "@starter/database";
import { DatabaseService } from "@/database";
import { CategoryDefinitionRepository } from "@/catalog/repositories/category/category-definition.repo";
import { CategoryRepository } from "@/catalog/repositories/category/category.repo";
import { CategoryService } from "./category.service";

const SEEDED_LOCATION_ID = "00000000-0000-0000-0000-000000000000";
const describeIfDatabase = process.env.DATABASE_URL ? describe : describe.skip;

describeIfDatabase("CategoryService", () => {
    let databaseService: DatabaseService;
    let service: CategoryService;

    beforeAll(async () => {
        databaseService = new DatabaseService();

        const categoryRepo = new CategoryRepository(databaseService);
        const categoryDefinitionRepo = new CategoryDefinitionRepository(databaseService);

        service = new CategoryService(categoryRepo, categoryDefinitionRepo);
    });

    afterEach(async () => {
        if (!databaseService) {
            return;
        }

        const db = databaseService.getDb();

        await db
            .delete(categoriesTable)
            .where(eq(categoriesTable.location_id, SEEDED_LOCATION_ID));

        await db
            .delete(categoryDefinitionsTable)
            .where(eq(categoryDefinitionsTable.owner_location_id, SEEDED_LOCATION_ID));
    });

    afterAll(async () => {
        if (!databaseService) {
            return;
        }

        await databaseService.onModuleDestroy();
    });

    it("creates a location-managed category and its definition", async () => {
        const name = uniqueName("Burgers");

        const result = await service.create({
            location_id: SEEDED_LOCATION_ID,
            name,
            kind: "main",
            visibility: "visible",
            position: "10",
        });

        expect(result.name).toBe(name);
        expect(result.kind).toBe("main");
        expect(result.managed_by).toBe("location");
        expect(result.location_id).toBe(SEEDED_LOCATION_ID);
        expect(result.visibility).toBe("visible");
        expect(result.position).toBe("10");
        expect(result.product_count).toBe(0);

        const db = databaseService.getDb();
        const [category] = await db
            .select()
            .from(categoriesTable)
            .where(eq(categoriesTable.id, result.id))
            .limit(1);

        expect(category).toBeDefined();
        expect(category.location_id).toBe(SEEDED_LOCATION_ID);
        expect(category.visibility).toBe("visible");
        expect(category.position).toBe("10");

        const [definition] = await db
            .select()
            .from(categoryDefinitionsTable)
            .where(eq(categoryDefinitionsTable.id, category.category_definition_id))
            .limit(1);

        expect(definition).toBeDefined();
        expect(definition.managed_by).toBe("location");
        expect(definition.owner_location_id).toBe(SEEDED_LOCATION_ID);
        expect(definition.name).toBe(name);
        expect(definition.kind).toBe("main");
    });

    it("lists and counts categories per location", async () => {
        await service.create({
            location_id: SEEDED_LOCATION_ID,
            name: uniqueName("Pizza"),
            kind: "main",
            position: "20",
        });

        await service.create({
            location_id: SEEDED_LOCATION_ID,
            name: uniqueName("Sides"),
            kind: "side",
            position: "30",
        });

        const primaryCategories = await service.list({
            location_id: SEEDED_LOCATION_ID,
            order: "position",
        });

        const primaryCount = await service.count({
            location_id: SEEDED_LOCATION_ID,
        });

        expect(primaryCategories).toHaveLength(2);
        expect(primaryCategories.map((category) => category.location_id)).toEqual([
            SEEDED_LOCATION_ID,
            SEEDED_LOCATION_ID,
        ]);
        expect(primaryCategories.map((category) => category.position)).toEqual(["20", "30"]);
        expect(primaryCount).toBe(2);
    });

    it("updates definition-owned and category-owned fields together", async () => {
        const created = await service.create({
            location_id: SEEDED_LOCATION_ID,
            name: uniqueName("Lunch"),
            kind: "main",
            visibility: "visible",
            position: "50",
        });

        const updated = await service.update(created.id, {
            name: uniqueName("Soft Drinks"),
            kind: "drink",
            visibility: "hidden",
            position: "60",
        });

        expect(updated.name).toBeTruthy();
        expect(updated.kind).toBe("drink");
        expect(updated.visibility).toBe("hidden");
        expect(updated.position).toBe("60");

        const db = databaseService.getDb();
        const [category] = await db
            .select()
            .from(categoriesTable)
            .where(eq(categoriesTable.id, created.id))
            .limit(1);

        expect(category.visibility).toBe("hidden");
        expect(category.position).toBe("60");

        const [definition] = await db
            .select()
            .from(categoryDefinitionsTable)
            .where(eq(categoryDefinitionsTable.id, category.category_definition_id))
            .limit(1);

        expect(definition.name).toBe(updated.name);
        expect(definition.kind).toBe("drink");
    });

    it("deletes the category and makes it unreachable through the service", async () => {
        const created = await service.create({
            location_id: SEEDED_LOCATION_ID,
            name: uniqueName("Seasonal"),
            kind: "dessert",
        });

        await service.delete(created.id);

        await expect(service.getById(created.id)).rejects.toThrow(NotFoundException);

        const db = databaseService.getDb();
        const [category] = await db
            .select()
            .from(categoriesTable)
            .where(eq(categoriesTable.id, created.id))
            .limit(1);

        expect(category).toBeUndefined();
    });
});

function uniqueName(prefix: string): string {
    return `${prefix}-${randomUUID()}`;
}
