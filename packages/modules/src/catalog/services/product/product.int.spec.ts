import { randomUUID } from "node:crypto";
import { NotFoundException } from "@nestjs/common";
import {
    categoriesTable,
    categoryDefinitionsTable,
    eq,
    locationsTable,
    modifierDefinitionsTable,
    modifierOptionDefinitionsTable,
    modifierOptionsTable,
    modifiersTable,
    organizationsTable,
    productDefinitionsTable,
    productsTable,
    variantDefinitionsTable,
    variantsTable,
} from "@starter/database";
import { DatabaseService } from "@/database";
import { CategoryDefinitionRepository } from "@/catalog/repositories/category/category-definition.repo";
import { CategoryRepository } from "@/catalog/repositories/category/category.repo";
import { ModifierDefinitionRepository } from "@/catalog/repositories/modifier/modifier-definition.repo";
import { ModifierRepository } from "@/catalog/repositories/modifier/modifier.repo";
import { ProductDefinitionRepository } from "@/catalog/repositories/product/product-definition.repo";
import { ProductRepository } from "@/catalog/repositories/product/product.repo";
import { PriceRepository } from "@/catalog/repositories/price.repo";
import { CategoryService } from "../category/category.service";
import { ProductService } from "./product.service";
import { ProductDefinitionService } from "./product-definition.service";

const SEEDED_LOCATION_ID = "00000000-0000-0000-0000-000000000000";
const TEST_CATEGORY_PREFIX = "product-int-category";
const TEST_PRODUCT_PREFIX = "product-int-product";

const describeIfDatabase = process.env.DATABASE_URL ? describe : describe.skip;

describeIfDatabase("ProductService", () => {
    let databaseService: DatabaseService;
    let categoryService: CategoryService;
    let service: ProductService;
    let productDefinitionService: ProductDefinitionService;

    beforeAll(async () => {
        databaseService = new DatabaseService();
        await ensureSeededLocation(databaseService);

        const categoryDefinitionRepo = new CategoryDefinitionRepository(databaseService);
        const categoryRepo = new CategoryRepository(databaseService);
        categoryService = new CategoryService(categoryRepo, categoryDefinitionRepo);
        _categoryService = categoryService;

        const productRepo = new ProductRepository(databaseService);
        const productDefinitionRepo = new ProductDefinitionRepository(databaseService);
        const modifierRepo = new ModifierRepository(databaseService);
        const priceRepo = new PriceRepository(databaseService);

        service = new ProductService(
            productRepo,
            productDefinitionRepo,
            modifierRepo,
            priceRepo,
            categoryService,
        );
        productDefinitionService = new ProductDefinitionService(
            productDefinitionRepo,
            priceRepo,
        );
    });

    afterAll(async () => {
        if (!databaseService) {
            return;
        }

        await databaseService.onModuleDestroy();
    });

    it("creates a product with a canonical category stored on the definition", async () => {
        const category = await createTestCategory("main");

        const product = await service.create({
            title: uniqueName(TEST_PRODUCT_PREFIX),
            description: "Product test description",
            image_url: "https://example.com/product.png",
            managed_by: "location",
            location_id: SEEDED_LOCATION_ID,
            category_id: category.id,
            status: "draft",
            variant: buildVariantInput("Default", 999),
            extra_ids: [],
            tag_ids: [],
        });

        expect(product.location_id).toBe(SEEDED_LOCATION_ID);
        expect(product.category_id).toBe(category.id);
        expect(product.title).toContain(TEST_PRODUCT_PREFIX);
        expect(product.status).toBe("draft");

        const db = databaseService.getDb();
        const [row] = await db
            .select()
            .from(productsTable)
            .where(eq(productsTable.id, product.id))
            .limit(1);

        expect(row).toBeDefined();
        expect(row.location_id).toBe(SEEDED_LOCATION_ID);

        const [definition] = await db
            .select()
            .from(productDefinitionsTable)
            .where(eq(productDefinitionsTable.id, row.product_definition_id))
            .limit(1);

        expect(definition).toBeDefined();
        expect(definition.owner_location_id).toBe(SEEDED_LOCATION_ID);
        expect(definition.category_definition_id).toBe(category.definition_id);
        expect(definition.title).toBe(product.title);
    });

    it("filters products by the derived location category", async () => {
        const burgers = await createTestCategory("main");
        const drinks = await createTestCategory("drink");

        const burgerProduct = await service.create({
            title: uniqueName(`${TEST_PRODUCT_PREFIX}-burger`),
            description: null,
            image_url: null,
            managed_by: "location",
            location_id: SEEDED_LOCATION_ID,
            category_id: burgers.id,
            status: "draft",
            variant: buildVariantInput("Default", 999),
            extra_ids: [],
            tag_ids: [],
        });

        await service.create({
            title: uniqueName(`${TEST_PRODUCT_PREFIX}-drink`),
            description: null,
            image_url: null,
            managed_by: "location",
            location_id: SEEDED_LOCATION_ID,
            category_id: drinks.id,
            status: "draft",
            variant: buildVariantInput("Default", 999),
            extra_ids: [],
            tag_ids: [],
        });

        const result = await service.list({
            location_id: SEEDED_LOCATION_ID,
            category_id: burgers.id,
        });

        expect(result.total).toBe(1);
        expect(result.products).toHaveLength(1);
        expect(result.products[0]?.id).toBe(burgerProduct.id);
        expect(result.products[0]?.category_id).toBe(burgers.id);
    });

    it("updates the product category by changing the product definition category", async () => {
        const initialCategory = await createTestCategory("main");
        const nextCategory = await createTestCategory("drink");

        const created = await service.create({
            title: uniqueName(TEST_PRODUCT_PREFIX),
            description: null,
            image_url: null,
            managed_by: "location",
            location_id: SEEDED_LOCATION_ID,
            category_id: initialCategory.id,
            status: "draft",
            variant: buildVariantInput("Default", 999),
            extra_ids: [],
            tag_ids: [],
        });

        const updated = await service.update(created.id, {
            category_id: nextCategory.id,
            status: "published",
        });

        expect(updated.category_id).toBe(nextCategory.id);
        expect(updated.status).toBe("published");
        expect(updated.is_sellable).toBe(true);

        const db = databaseService.getDb();
        const [row] = await db
            .select()
            .from(productsTable)
            .where(eq(productsTable.id, created.id))
            .limit(1);

        const [definition] = await db
            .select()
            .from(productDefinitionsTable)
            .where(eq(productDefinitionsTable.id, row.product_definition_id))
            .limit(1);

        expect(definition.category_definition_id).toBe(nextCategory.definition_id);
    });

    it("creates, updates, and deletes a variant through definition and operational rows", async () => {
        const category = await createTestCategory("main");
        const product = await service.create({
            title: uniqueName(TEST_PRODUCT_PREFIX),
            description: "Has variants",
            image_url: null,
            managed_by: "location",
            location_id: SEEDED_LOCATION_ID,
            category_id: category.id,
            status: "draft",
            variant: buildVariantInput("Default", 999),
            extra_ids: [],
            tag_ids: [],
        });

        const variant = await service.createVariant({
            product_id: product.id,
            managed_by: "location",
            title: "Regular",
            is_default: true,
            is_active: true,
            sku: "REG-001",
            base_price: {
                amount: 1299,
                managed_by: "location",
                location_id: SEEDED_LOCATION_ID,
            },
        });

        expect(variant.product_id).toBe(product.id);
        expect(variant.title).toBe("Regular");
        expect(variant.is_default).toBe(true);
        expect(variant.base_price.amount).toBe(1299);

        const db = databaseService.getDb();
        const [variantRow] = await db
            .select()
            .from(variantsTable)
            .where(eq(variantsTable.id, variant.id))
            .limit(1);

        expect(variantRow).toBeDefined();
        expect(variantRow.sku).toBe("REG-001");

        const [variantDefinition] = await db
            .select()
            .from(variantDefinitionsTable)
            .where(eq(variantDefinitionsTable.id, variantRow.variant_definition_id))
            .limit(1);

        expect(variantDefinition).toBeDefined();
        expect(variantDefinition.title).toBe("Regular");
        expect(variantDefinition.is_default).toBe(true);

        const hydratedDefinition = await productDefinitionService.getById(
            variantDefinition.product_definition_id,
            { include: ["variants"] },
        );

        expect(hydratedDefinition.variant_definitions).toHaveLength(1);
        expect(hydratedDefinition.variant_definitions?.[0]?.id).toBe(variantDefinition.id);
        expect(hydratedDefinition.variant_definitions?.[0]?.price.amount).toBe(1299);

        const updated = await service.updateVariant(product.id, variant.id, {
            is_default: false,
            is_active: false,
            sku: "REG-002",
            base_price: {
                amount: 1299,
            },
        });

        expect(updated.is_active).toBe(false);
        expect(updated.is_default).toBe(false);
        expect(updated.sku).toBe("REG-002");

        await service.deleteVariant(variant.id);
        await expect(service.updateVariant(product.id, variant.id, {
            sku: "X",
            base_price: {
                amount: 1299,
            },
        })).rejects.toThrow(NotFoundException);
    });

    it("creates a sellable product from a product definition and instantiates variants and modifiers", async () => {
        const db = databaseService.getDb();
        const categoryDefinitionRepo = new CategoryDefinitionRepository(databaseService);
        const categoryRepo = new CategoryRepository(databaseService);
        const modifierDefinitionRepo = new ModifierDefinitionRepository(databaseService);

        const categoryDefinition = await categoryDefinitionRepo.create({
            managed_by: "organization",
            owner_location_id: null,
            name: uniqueName("product-definition-category"),
            kind: "main",
        });

        const locationCategory = await categoryRepo.create({
            category_definition_id: categoryDefinition.id,
            location_id: SEEDED_LOCATION_ID,
            visibility: "visible",
            position: "0",
        });

        const productDefinition = await productDefinitionService.create({
            managed_by: "organization",
            owner_location_id: null,
            category_definition_id: categoryDefinition.id,
            title: uniqueName("product-definition"),
            description: "Catalog product",
            image_url: "https://example.com/catalog-product.png",
        });

        const variantDefinition = await productDefinitionService.createVariant({
            product_definition_id: productDefinition.id,
            title: "Large",
            is_default: true,
            is_active: true,
            price: {
                amount: 1599,
                managed_by: "organization",
            },
        });

        const modifierDefinition = await modifierDefinitionRepo.create({
            managed_by: "organization",
            owner_location_id: null,
            name: uniqueName("modifier-definition"),
            min_select: 0,
            max_select: 2,
            is_required: false,
        });

        const [optionDefinition] = await modifierDefinitionRepo.createOptionDefinitions([{
            modifier_definition_id: modifierDefinition.id,
            name: "Extra cheese",
            price_adjustment: 200,
            position: "0",
        }]);

        expect(optionDefinition).toBeDefined();

        await productDefinitionService.syncModifiers(productDefinition.id, [modifierDefinition.id]);

        const product = await service.createFromDefinition({
            product_definition_id: productDefinition.id,
            location_id: SEEDED_LOCATION_ID,
            status: "published",
        });

        expect(product.product_definition_id).toBe(productDefinition.id);
        expect(product.category_id).toBe(locationCategory.id);
        expect(product.status).toBe("published");
        expect(product.variants).toHaveLength(1);
        expect(product.variants?.[0]?.title).toBe(variantDefinition.title);
        expect(product.modifiers).toHaveLength(1);
        expect(product.modifiers?.[0]?.modifier_definition_id).toBe(modifierDefinition.id);
        expect(product.modifiers?.[0]?.options).toHaveLength(1);

        const [productRow] = await db
            .select()
            .from(productsTable)
            .where(eq(productsTable.id, product.id))
            .limit(1);

        expect(productRow).toBeDefined();
        expect(productRow.product_definition_id).toBe(productDefinition.id);

        const [modifierRow] = await db
            .select()
            .from(modifiersTable)
            .where(eq(modifiersTable.modifier_definition_id, modifierDefinition.id))
            .limit(1);

        expect(modifierRow).toBeDefined();
        expect(modifierRow.location_id).toBe(SEEDED_LOCATION_ID);

        const [modifierOptionRow] = await db
            .select()
            .from(modifierOptionsTable)
            .where(eq(modifierOptionsTable.modifier_id, modifierRow.id))
            .limit(1);

        expect(modifierOptionRow).toBeDefined();
        expect(modifierOptionRow.modifier_option_definition_id).toBe(optionDefinition.id);

        await expect(service.createFromDefinition({
            product_definition_id: productDefinition.id,
            location_id: SEEDED_LOCATION_ID,
        })).rejects.toThrow("already instantiated");

        await db.delete(modifierOptionsTable).where(eq(modifierOptionsTable.id, modifierOptionRow.id));
        await db.delete(modifiersTable).where(eq(modifiersTable.id, modifierRow.id));
        await db.delete(modifierOptionDefinitionsTable).where(eq(modifierOptionDefinitionsTable.id, optionDefinition.id));
        await db.delete(modifierDefinitionsTable).where(eq(modifierDefinitionsTable.id, modifierDefinition.id));
        await db.delete(variantsTable).where(eq(variantsTable.product_id, product.id));
        await db.delete(productsTable).where(eq(productsTable.id, product.id));
        await db.delete(variantDefinitionsTable).where(eq(variantDefinitionsTable.id, variantDefinition.id));
        await db.delete(productDefinitionsTable).where(eq(productDefinitionsTable.id, productDefinition.id));
        await db.delete(categoriesTable).where(eq(categoriesTable.id, locationCategory.id));
        await db.delete(categoryDefinitionsTable).where(eq(categoryDefinitionsTable.id, categoryDefinition.id));
    });
});

async function createTestCategory(kind: "main" | "side" | "drink" | "dessert") {
    return categoryServiceSingleton().create({
        location_id: SEEDED_LOCATION_ID,
        name: uniqueName(TEST_CATEGORY_PREFIX),
        kind,
    });
}

let _categoryService: CategoryService | undefined;
function categoryServiceSingleton(): CategoryService {
    if (!_categoryService) {
        throw new Error("CategoryService is not initialized");
    }
    return _categoryService;
}

function uniqueName(prefix: string): string {
    return `${prefix}-${randomUUID()}`;
}

function buildVariantInput(title: string, amount: number) {
    return {
        product_id: "",
        title,
        managed_by: "location" as const,
        is_default: true,
        is_active: true,
        base_price: {
            amount,
            managed_by: "location" as const,
            location_id: SEEDED_LOCATION_ID,
        },
    };
}

async function ensureSeededLocation(databaseService: DatabaseService): Promise<void> {
    const db = databaseService.getDb();

    await db
        .insert(organizationsTable)
        .values({ id: 1, name: "Test Organization" })
        .onConflictDoNothing();

    await db
        .insert(locationsTable)
        .values({
            id: SEEDED_LOCATION_ID,
            name: "Test Location",
            address_line1: "Test Street 1",
            address_line2: null,
            city: "Test City",
            postal_code: "00000",
            country_code: "TC",
            country: "Test Country",
            currency_code: "EUR",
            timezone: "Europe/Berlin",
            is_active: true,
        })
        .onConflictDoUpdate({
            target: locationsTable.id,
            set: {
                name: "Test Location",
                address_line1: "Test Street 1",
                address_line2: null,
                city: "Test City",
                postal_code: "00000",
                country_code: "TC",
                country: "Test Country",
                currency_code: "EUR",
                timezone: "Europe/Berlin",
                is_active: true,
            },
        });
}
