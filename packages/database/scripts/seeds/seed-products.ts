import "dotenv/config";
import { and, createPostgresClient, createDb, eq, isNull } from "../../src";
import type {
    CategoryInsert,
    ModifierGroupInsert,
    ModifierOptionInsert,
    ModifierGroupProductLinkInsert,
    ProductInsert,
    ProductVariantInsert,
    ProductVariantPriceInsert,
    TagProductLinkInsert,
} from "../../src/schema/catalog/types";
import {
    categoriesTable,
    locationsTable,
    modifierGroupProductLinksTable,
    modifierGroupsTable,
    modifierOptionsTable,
    productVariantsTable,
    productVariantPricesTable,
    productsTable,
    tagProductLinksTable,
    tagsTable,
} from "../../src";

// ============================================================
// SEED DATA
// ============================================================

const UNSPLASH_IMAGES = [
    "https://images.unsplash.com/photo-1568901344175-859f224c9e42?w=600",
    "https://images.unsplash.com/photo-1571091718767-18b5b4537b23?w=600",
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600",
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600",
    "https://images.unsplash.com/photo-1546060991-2a21eac9b55f?w=600",
    "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=600",
    "https://images.unsplash.com/photo-1567620905739-2aaea43fc63d?w=600",
    "https://images.unsplash.com/photo-1529692232651-f32cc29f5b59?w=600",
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600",
    "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=600",
    "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600",
    "https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=600",
    "https://images.unsplash.com/photo-1481070555726-e2fe8357725c?w=600",
    "https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=600",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600",
    "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=600",
    "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=600",
    "https://images.unsplash.com/photo-1559847844-5315695dadae?w=600",
    "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=600",
    "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=600",
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600",
    "https://images.unsplash.com/photo-1544025162-d76694265947?w=600",
    "https://images.unsplash.com/photo-1493770348161-369560ae357d?w=600",
    "https://images.unsplash.com/photo-1562059390-a761a284768f?w=600",
    "https://images.unsplash.com/photo-1600891964092-4316c292032d?w=600",
    "https://images.unsplash.com/photo-1604329760661-e71dc83f2b26?w=600",
    "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=600",
    "https://images.unsplash.com/photo-1541791134674-42e9e17a9c52?w=600",
    "https://images.unsplash.com/photo-1574484284002-952d92456975?w=600",
    "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=600",
];

const CATEGORIES: Pick<CategoryInsert, "name" | "kind" | "position">[] = [
    { name: "Burgers", kind: "main", position: "0" },
    { name: "Pizzas", kind: "main", position: "1" },
    { name: "Salads", kind: "main", position: "2" },
    { name: "Sides", kind: "side", position: "3" },
    { name: "Drinks", kind: "drink", position: "4" },
    { name: "Desserts", kind: "dessert", position: "5" },
];

const PRODUCTS: Array<{
    title: string;
    description: string;
    categoryName: string;
    variants: { title: string; priceCents: number }[];
}> = [
    { title: "Classic Cheeseburger", description: "Juicy beef patty with melted cheddar", categoryName: "Burgers", variants: [{ title: "Standard", priceCents: 1299 }, { title: "Double", priceCents: 1699 }] },
    { title: "Bacon Burger", description: "Beef burger topped with crispy bacon", categoryName: "Burgers", variants: [{ title: "Standard", priceCents: 1499 }] },
    { title: "Veggie Burger", description: "Plant-based patty with fresh toppings", categoryName: "Burgers", variants: [{ title: "Standard", priceCents: 1199 }] },
    { title: "Margherita", description: "Tomato, mozzarella, basil", categoryName: "Pizzas", variants: [{ title: "Small", priceCents: 999 }, { title: "Large", priceCents: 1499 }] },
    { title: "Pepperoni", description: "Classic pepperoni with marinara", categoryName: "Pizzas", variants: [{ title: "Small", priceCents: 1099 }, { title: "Large", priceCents: 1699 }] },
    { title: "Hawaiian", description: "Ham, pineapple, mozzarella", categoryName: "Pizzas", variants: [{ title: "Medium", priceCents: 1299 }] },
    { title: "Quattro Formaggi", description: "Four cheese blend", categoryName: "Pizzas", variants: [{ title: "Large", priceCents: 1599 }] },
    { title: "BBQ Chicken", description: "Grilled chicken with BBQ sauce", categoryName: "Pizzas", variants: [{ title: "Medium", priceCents: 1399 }] },
    { title: "Caesar Salad", description: "Romaine, parmesan, caesar dressing", categoryName: "Salads", variants: [{ title: "Regular", priceCents: 899 }, { title: "Large", priceCents: 1199 }] },
    { title: "Greek Salad", description: "Feta, olives, cucumbers", categoryName: "Salads", variants: [{ title: "Regular", priceCents: 899 }] },
    { title: "Garden Salad", description: "Mixed greens with vinaigrette", categoryName: "Salads", variants: [{ title: "Regular", priceCents: 699 }] },
    { title: "Cobb Salad", description: "Chicken, bacon, avocado, eggs", categoryName: "Salads", variants: [{ title: "Regular", priceCents: 1299 }] },
    { title: "French Fries", description: "Crispy golden fries", categoryName: "Sides", variants: [{ title: "Regular", priceCents: 399 }, { title: "Large", priceCents: 549 }] },
    { title: "Onion Rings", description: "Crispy battered onion rings", categoryName: "Sides", variants: [{ title: "Regular", priceCents: 449 }] },
    { title: "Mozzarella Sticks", description: "Breaded cheese sticks", categoryName: "Sides", variants: [{ title: "6pcs", priceCents: 599 }] },
    { title: "Coleslaw", description: "Creamy cabbage salad", categoryName: "Sides", variants: [{ title: "Regular", priceCents: 299 }] },
    { title: "Garlic Bread", description: "Toasted bread with garlic butter", categoryName: "Sides", variants: [{ title: "4 slices", priceCents: 399 }] },
    { title: "Coca-Cola", description: "Classic cola", categoryName: "Drinks", variants: [{ title: "330ml", priceCents: 299 }, { title: "500ml", priceCents: 399 }] },
    { title: "Sprite", description: "Lemon-lime soda", categoryName: "Drinks", variants: [{ title: "330ml", priceCents: 299 }] },
    { title: "Fresh Orange Juice", description: "Freshly squeezed orange juice", categoryName: "Drinks", variants: [{ title: "250ml", priceCents: 449 }] },
    { title: "Iced Tea", description: "Refreshing iced tea", categoryName: "Drinks", variants: [{ title: "500ml", priceCents: 399 }] },
    { title: "Espresso", description: "Strong Italian espresso", categoryName: "Drinks", variants: [{ title: "Single", priceCents: 249 }] },
    { title: "Cappuccino", description: "Espresso with steamed milk", categoryName: "Drinks", variants: [{ title: "Regular", priceCents: 349 }] },
    { title: "Lemonade", description: "Homemade lemonade", categoryName: "Drinks", variants: [{ title: "400ml", priceCents: 399 }] },
    { title: "Water", description: "Still mineral water", categoryName: "Drinks", variants: [{ title: "500ml", priceCents: 249 }] },
    { title: "Chocolate Brownie", description: "Warm chocolate brownie", categoryName: "Desserts", variants: [{ title: "Single", priceCents: 599 }] },
    { title: "Tiramisu", description: "Classic Italian dessert", categoryName: "Desserts", variants: [{ title: "Portion", priceCents: 699 }] },
    { title: "Cheesecake", description: "Creamy New York style", categoryName: "Desserts", variants: [{ title: "Slice", priceCents: 649 }] },
    { title: "Ice Cream", description: "Vanilla, chocolate or strawberry", categoryName: "Desserts", variants: [{ title: "2 scoops", priceCents: 449 }] },
    { title: "Apple Pie", description: "Warm apple pie with cinnamon", categoryName: "Desserts", variants: [{ title: "Slice", priceCents: 549 }] },
];

const MODIFIER_GROUPS: Array<{ name: string; min: number; max: number | null; required: boolean; options: { name: string; priceCents: number }[] }> = [
    { name: "Size", min: 0, max: 1, required: false, options: [{ name: "Large", priceCents: 199 }, { name: "Extra Large", priceCents: 399 }] },
    { name: "Extras", min: 0, max: 3, required: false, options: [{ name: "Extra Cheese", priceCents: 99 }, { name: "Bacon", priceCents: 149 }, { name: "Avocado", priceCents: 129 }] },
];

// Product titles that should get modifier groups linked (burgers, pizzas)
const PRODUCTS_WITH_EXTRAS = ["Classic Cheeseburger", "Bacon Burger", "Margherita", "Pepperoni"];

// Product titles for tags (key = tag key, value = product titles)
const TAG_ASSIGNMENTS: Record<string, string[]> = {
    "popular": ["Classic Cheeseburger", "Margherita", "Caesar Salad", "French Fries", "Chocolate Brownie"],
    "vegetarian": ["Veggie Burger", "Margherita", "Greek Salad", "Garden Salad", "Tiramisu"],
    "spicy": ["Pepperoni", "BBQ Chicken"],
    "new": ["Hawaiian", "Cobb Salad", "Lemonade"],
};

// ============================================================
// MAIN
// ============================================================

async function main() {
    console.log("🌱 Seeding products...");

    if (!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL is not set");
    }

    const client = createClient(process.env.DATABASE_URL);
    const db = createDb(client);

    try {
        // Ensure org exists
        const org = await db.query.organizationsTable.findFirst();
        if (!org) {
            throw new Error("Organization not found. Run seed-all.ts first.");
        }

        // Get or create location
        let location = await db.query.locationsTable.findFirst();
        if (!location) {
            const [loc] = await db.insert(locationsTable).values({
                name: "Downtown Branch",
                address_line1: "Main Street 1",
                city: "Berlin",
                postal_code: "10115",
                country_code: "DE",
                country: "Germany",
                currency_code: "EUR",
                timezone: "Europe/Berlin",
                is_active: true,
            }).returning();
            location = loc;
        }

        if (!location) throw new Error("Failed to get or create location");

        // Upsert categories (org-level)
        const categoryMap = new Map<string, string>();
        for (const cat of CATEGORIES) {
            let row = await db.query.categoriesTable.findFirst({
                where: and(eq(categoriesTable.name, cat.name), isNull(categoriesTable.location_id)),
            });
            if (!row) {
                const [inserted] = await db.insert(categoriesTable).values({
                    ...cat,
                    location_id: null,
                    status: "active",
                } as CategoryInsert).returning();
                row = inserted;
            }
            if (row) categoryMap.set(cat.name, row.id);
        }

        // Create modifier groups (org-level) - skip if already exist
        const modifierGroupIds: string[] = [];
        for (const mg of MODIFIER_GROUPS) {
            let group = await db.query.modifierGroupsTable.findFirst({
                where: and(eq(modifierGroupsTable.name, mg.name), isNull(modifierGroupsTable.location_id)),
            });
            if (!group) {
                const [inserted] = await db.insert(modifierGroupsTable).values({
                    location_id: null,
                    name: mg.name,
                    min_select: mg.min,
                    max_select: mg.max,
                    is_required: mg.required,
                } as ModifierGroupInsert).returning();
                group = inserted;
                if (group) {
                    for (let i = 0; i < mg.options.length; i++) {
                        await db.insert(modifierOptionsTable).values({
                            modifier_group_id: group!.id,
                            name: mg.options[i].name,
                            price_adjustment: mg.options[i].priceCents,
                            position: String(i),
                            is_available: true,
                        } as ModifierOptionInsert);
                    }
                }
            }
            if (group) modifierGroupIds.push(group.id);
        }

        // Get or create tags
        const tagMap = new Map<string, string>();
        const tagKeys = [...new Set(Object.keys(TAG_ASSIGNMENTS))];
        for (const key of tagKeys) {
            let tag = await db.query.tagsTable.findFirst({ where: eq(tagsTable.key, key) });
            if (!tag) {
                const name = key.split("-").map(w => w[0].toUpperCase() + w.slice(1)).join(" ");
                const [inserted] = await db.insert(tagsTable).values({
                    name,
                    key,
                    is_system: false,
                }).returning();
                tag = inserted;
            }
            if (tag) tagMap.set(key, tag.id);
        }

        // Create products
        const createdProductIds: string[] = [];
        const productTitleToId = new Map<string, string>();

        for (let i = 0; i < Math.min(PRODUCTS.length, 30); i++) {
            const p = PRODUCTS[i];
            const categoryId = categoryMap.get(p.categoryName);
            if (!categoryId) continue;

            const existing = await db.query.productsTable.findFirst({
                where: and(
                    eq(productsTable.category_id, categoryId),
                    eq(productsTable.title, p.title),
                ),
            });
            if (existing) {
                productTitleToId.set(p.title, existing.id);
                continue;
            }

            const imageUrl = UNSPLASH_IMAGES[i % UNSPLASH_IMAGES.length];

            const [product] = await db.insert(productsTable).values({
                category_id: categoryId,
                location_id: null,
                title: p.title,
                description: p.description,
                image_url: imageUrl,
                status: "published",
            } as ProductInsert).returning();

            if (!product) continue;

            createdProductIds.push(product.id);
            productTitleToId.set(p.title, product.id);

            for (let vIdx = 0; vIdx < p.variants.length; vIdx++) {
                const v = p.variants[vIdx];
                const [variant] = await db.insert(productVariantsTable).values({
                    product_id: product.id,
                    title: v.title,
                    is_default: vIdx === 0,
                    is_active: true,
                } as ProductVariantInsert).returning();
                if (variant) {
                    await db.insert(productVariantPricesTable).values({
                        product_variant_id: variant.id,
                        amount: v.priceCents,
                    } as ProductVariantPriceInsert);
                }
            }
        }

        // Link modifier groups to products
        const sizeGroupId = modifierGroupIds[0];
        const extrasGroupId = modifierGroupIds[1];
        for (const title of PRODUCTS_WITH_EXTRAS) {
            const productId = productTitleToId.get(title);
            if (!productId) continue;
            const links: ModifierGroupProductLinkInsert[] = [];
            if (title.includes("Burger") || title.includes("Cheeseburger")) {
                if (sizeGroupId) links.push({ modifier_group_id: sizeGroupId, product_id: productId, position: "0" });
                if (extrasGroupId) links.push({ modifier_group_id: extrasGroupId, product_id: productId, position: "1" });
            } else if (title.includes("Pizza") || title === "Margherita" || title === "Pepperoni") {
                if (extrasGroupId) links.push({ modifier_group_id: extrasGroupId, product_id: productId, position: "0" });
            }
            for (const link of links) {
                await db
                    .insert(modifierGroupProductLinksTable)
                    .values(link)
                    .onConflictDoNothing({
                        target: [
                            modifierGroupProductLinksTable.modifier_group_id,
                            modifierGroupProductLinksTable.product_id,
                        ],
                    });
            }
        }

        // Link tags to products
        for (const [tagKey, titles] of Object.entries(TAG_ASSIGNMENTS)) {
            const tagId = tagMap.get(tagKey);
            if (!tagId) continue;
            for (let pos = 0; pos < titles.length; pos++) {
                const productId = productTitleToId.get(titles[pos]);
                if (!productId) continue;
                await db
                    .insert(tagProductLinksTable)
                    .values({
                        product_id: productId,
                        tag_id: tagId,
                        position: String(pos),
                    } as TagProductLinkInsert)
                    .onConflictDoNothing({
                        target: [tagProductLinksTable.product_id, tagProductLinksTable.tag_id],
                    });
            }
        }

        console.log(`✅ Seeded ${createdProductIds.length} products with variants, modifiers, and tags.`);
        process.exit(0);
    } catch (err) {
        console.error("❌ Seed failed:", err);
        process.exit(1);
    }
}

main();
