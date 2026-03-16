import { randomUUID } from "node:crypto";
import { NotFoundException } from "@nestjs/common";
import {
    eq,
    inArray,
    modifierDefinitionsTable,
    modifierOptionDefinitionsTable,
    modifierOptionsTable,
    modifiersTable,
} from "@starter/database";
import { DatabaseService } from "@/database";
import { ModifierDefinitionRepository } from "@/catalog/repositories/modifier/modifier-definition.repo";
import { ModifierRepository } from "@/catalog/repositories/modifier/modifier.repo";
import { ModifierService } from "./modifier.service";

const SEEDED_LOCATION_ID = "00000000-0000-0000-0000-000000000000";
const TEST_MODIFIER_PREFIX = "modifier-int";
const describeIfDatabase = process.env.DATABASE_URL ? describe : describe.skip;

describeIfDatabase("ModifierService", () => {
    let databaseService: DatabaseService;
    let service: ModifierService;

    beforeAll(async () => {
        databaseService = new DatabaseService();

        const modifierRepo = new ModifierRepository(databaseService);
        const modifierDefinitionRepo = new ModifierDefinitionRepository(databaseService);

        service = new ModifierService(modifierRepo, modifierDefinitionRepo);
    });

    afterEach(async () => {
        if (!databaseService) {
            return;
        }

        const db = databaseService.getDb();
        const modifierRows = await db
            .select({ id: modifiersTable.id })
            .from(modifiersTable)
            .where(eq(modifiersTable.location_id, SEEDED_LOCATION_ID));
        const modifierIds = modifierRows.map((row) => row.id);

        const modifierDefinitionRows = await db
            .select({ id: modifierDefinitionsTable.id })
            .from(modifierDefinitionsTable)
            .where(eq(modifierDefinitionsTable.owner_location_id, SEEDED_LOCATION_ID));
        const modifierDefinitionIds = modifierDefinitionRows.map((row) => row.id);

        if (modifierIds.length > 0) {
            await db
                .delete(modifierOptionsTable)
                .where(inArray(modifierOptionsTable.modifier_id, modifierIds));
        }

        await db
            .delete(modifiersTable)
            .where(eq(modifiersTable.location_id, SEEDED_LOCATION_ID));

        for (const modifierDefinitionId of modifierDefinitionIds) {
            await db
                .delete(modifierOptionDefinitionsTable)
                .where(eq(modifierOptionDefinitionsTable.modifier_definition_id, modifierDefinitionId));
        }

        await db
            .delete(modifierDefinitionsTable)
            .where(eq(modifierDefinitionsTable.owner_location_id, SEEDED_LOCATION_ID));
    });

    afterAll(async () => {
        if (!databaseService) {
            return;
        }

        await databaseService.onModuleDestroy();
    });

    it("creates a location-managed modifier and its definition", async () => {
        const result = await service.create({
            location_id: SEEDED_LOCATION_ID,
            name: uniqueName("Sauces"),
            min_select: 0,
            max_select: 2,
            is_required: false,
            is_active: true,
        });

        expect(result.location_id).toBe(SEEDED_LOCATION_ID);
        expect(result.managed_by).toBe("location");
        expect(result.name).toContain("Sauces");
        expect(result.min_select).toBe(0);
        expect(result.max_select).toBe(2);
        expect(result.is_required).toBe(false);
        expect(result.is_active).toBe(true);
        expect(result.options).toEqual([]);

        const db = databaseService.getDb();
        const [modifier] = await db
            .select()
            .from(modifiersTable)
            .where(eq(modifiersTable.id, result.id))
            .limit(1);

        expect(modifier).toBeDefined();
        expect(modifier.location_id).toBe(SEEDED_LOCATION_ID);
        expect(modifier.is_active).toBe(true);

        const [definition] = await db
            .select()
            .from(modifierDefinitionsTable)
            .where(eq(modifierDefinitionsTable.id, modifier.modifier_definition_id))
            .limit(1);

        expect(definition).toBeDefined();
        expect(definition.managed_by).toBe("location");
        expect(definition.owner_location_id).toBe(SEEDED_LOCATION_ID);
        expect(definition.name).toBe(result.name);
        expect(definition.min_select).toBe(0);
        expect(definition.max_select).toBe(2);
        expect(definition.is_required).toBe(false);
    });

    it("lists and counts modifiers per location", async () => {
        await service.create({
            location_id: SEEDED_LOCATION_ID,
            name: uniqueName("Extras"),
            min_select: 0,
            max_select: 3,
            is_required: false,
        });

        await service.create({
            location_id: SEEDED_LOCATION_ID,
            name: uniqueName("Milk"),
            min_select: 1,
            max_select: 1,
            is_required: true,
        });

        const modifiers = await service.list({
            filter: { location_id: SEEDED_LOCATION_ID },
        });
        const count = await service.count({
            filter: { location_id: SEEDED_LOCATION_ID },
        });

        expect(modifiers).toHaveLength(2);
        expect(count).toBe(2);
        expect(modifiers.map((modifier) => modifier.location_id)).toEqual([
            SEEDED_LOCATION_ID,
            SEEDED_LOCATION_ID,
        ]);
    });

    it("updates definition-owned and operational modifier fields together", async () => {
        const created = await service.create({
            location_id: SEEDED_LOCATION_ID,
            name: uniqueName("Toppings"),
            min_select: 0,
            max_select: 3,
            is_required: false,
            is_active: true,
        });

        const updated = await service.update(created.id, {
            name: uniqueName("Add-ons"),
            min_select: 1,
            max_select: 4,
            is_required: true,
            is_active: false,
        });

        expect(updated.name).toContain("Add-ons");
        expect(updated.min_select).toBe(1);
        expect(updated.max_select).toBe(4);
        expect(updated.is_required).toBe(true);
        expect(updated.is_active).toBe(false);

        const db = databaseService.getDb();
        const [modifier] = await db
            .select()
            .from(modifiersTable)
            .where(eq(modifiersTable.id, created.id))
            .limit(1);

        expect(modifier.is_active).toBe(false);

        const [definition] = await db
            .select()
            .from(modifierDefinitionsTable)
            .where(eq(modifierDefinitionsTable.id, modifier.modifier_definition_id))
            .limit(1);

        expect(definition.name).toBe(updated.name);
        expect(definition.min_select).toBe(1);
        expect(definition.max_select).toBe(4);
        expect(definition.is_required).toBe(true);
    });

    it("creates, updates, and deletes a modifier option through both layers", async () => {
        const modifier = await service.create({
            location_id: SEEDED_LOCATION_ID,
            name: uniqueName("Cheese"),
            min_select: 0,
            max_select: 2,
            is_required: false,
        });

        const option = await service.createOption({
            modifier_id: modifier.id,
            name: "Extra Cheese",
            price_adjustment: 150,
            position: "10",
            is_active: true,
        });

        expect(option.modifier_id).toBe(modifier.id);
        expect(option.name).toBe("Extra Cheese");
        expect(option.price_adjustment).toBe(150);
        expect(option.position).toBe("10");
        expect(option.is_active).toBe(true);

        const db = databaseService.getDb();
        const [optionRow] = await db
            .select()
            .from(modifierOptionsTable)
            .where(eq(modifierOptionsTable.id, option.id))
            .limit(1);

        expect(optionRow).toBeDefined();
        expect(optionRow.modifier_id).toBe(modifier.id);
        expect(optionRow.position).toBe("10");
        expect(optionRow.price_adjustment_override).toBe(150);

        const [optionDefinition] = await db
            .select()
            .from(modifierOptionDefinitionsTable)
            .where(eq(modifierOptionDefinitionsTable.id, optionRow.modifier_option_definition_id))
            .limit(1);

        expect(optionDefinition).toBeDefined();
        expect(optionDefinition.name).toBe("Extra Cheese");
        expect(optionDefinition.position).toBe("10");
        expect(optionDefinition.price_adjustment).toBe(150);

        const updated = await service.updateOption(option.id, {
            name: "Double Cheese",
            price_adjustment: 250,
            position: "20",
            is_active: false,
        });

        expect(updated.name).toBe("Double Cheese");
        expect(updated.price_adjustment).toBe(250);
        expect(updated.position).toBe("20");
        expect(updated.is_active).toBe(false);

        const [updatedOption] = await db
            .select()
            .from(modifierOptionsTable)
            .where(eq(modifierOptionsTable.id, option.id))
            .limit(1);

        expect(updatedOption.position).toBe("20");
        expect(updatedOption.price_adjustment_override).toBe(250);
        expect(updatedOption.is_active).toBe(false);

        const [updatedOptionDefinition] = await db
            .select()
            .from(modifierOptionDefinitionsTable)
            .where(eq(modifierOptionDefinitionsTable.id, optionRow.modifier_option_definition_id))
            .limit(1);

        expect(updatedOptionDefinition.name).toBe("Double Cheese");
        expect(updatedOptionDefinition.position).toBe("20");
        expect(updatedOptionDefinition.price_adjustment).toBe(250);

        await service.deleteOption(option.id);
        await expect(service.updateOption(option.id, { position: "30" })).rejects.toThrow(NotFoundException);
    });
});

function uniqueName(prefix: string): string {
    return `${TEST_MODIFIER_PREFIX}-${prefix}-${randomUUID()}`;
}
