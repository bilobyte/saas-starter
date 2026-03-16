import "dotenv/config";
import {
    and,
    createPostgresClient,
    createDb,
    customerOrdersTable,
    orderItemsTable,
    orderStatusHistoryTable,
    paymentsTable,
    fulfillmentsTable,
    checkoutSettingsTable,
    categoriesTable,
    productsTable,
    productVariantsTable,
    productVariantPricesTable,
    locationsTable,
    organizationsTable,
    eq,
    isNull,
} from "../../src";

async function main() {
    console.log("🌱 Seeding database...");

    const client = createPostgresClient(process.env.DATABASE_URL!);
    const db = createDb(client);

    try {
        // Single-tenant organization
        await db
            .insert(organizationsTable)
            .values({ id: 1, name: "Acme Foods" })
            .onConflictDoNothing();

        // Location
        const existingLocation = await db.query.locationsTable.findFirst();
        const location =
            existingLocation ??
            (
                await db
                    .insert(locationsTable)
                    .values({
                        name: "Downtown Branch",
                        address_line1: "Main Street 1",
                        city: "Berlin",
                        postal_code: "10115",
                        country_code: "DE",
                        country: "Germany",
                        currency_code: "EUR",
                        timezone: "Europe/Berlin",
                        is_active: true,
                    })
                    .returning()
            )[0];

        if (!location) {
            throw new Error("Failed to seed location");
        }

        // Category
        const existingCategory = await db.query.categoriesTable.findFirst({
            where: and(eq(categoriesTable.name, "Burgers"), isNull(categoriesTable.location_id)),
        });
        const category =
            existingCategory ??
            (
                await db
                    .insert(categoriesTable)
                    .values({
                        name: "Burgers",
                        kind: "main",
                        position: "0",
                        location_id: null,
                        status: "active",
                    })
                    .returning()
            )[0];

        if (!category) {
            throw new Error("Failed to seed category");
        }

        // Product + variant + price
        const existingProduct = await db.query.productsTable.findFirst({
            where: and(eq(productsTable.category_id, category.id), eq(productsTable.title, "Classic Cheeseburger")),
        });
        const product =
            existingProduct ??
            (
                await db
                    .insert(productsTable)
                    .values({
                        category_id: category.id,
                        location_id: null,
                        title: "Classic Cheeseburger",
                        identity: `PRD-SEED-${Date.now()}`,
                        description: "Seeded MVP product",
                        status: "published",
                    })
                    .returning()
            )[0];

        if (!product) {
            throw new Error("Failed to seed product");
        }

        const existingVariant = await db.query.productVariantsTable.findFirst({
            where: and(eq(productVariantsTable.product_id, product.id), eq(productVariantsTable.title, "Standard")),
        });
        const variant =
            existingVariant ??
            (
                await db
                    .insert(productVariantsTable)
                    .values({
                        product_id: product.id,
                        title: "Standard",
                        is_default: true,
                        is_active: true,
                    })
                    .returning()
            )[0];

        if (!variant) {
            throw new Error("Failed to seed product variant");
        }

        const existingVariantPrice = await db.query.productVariantPricesTable.findFirst({
            where: eq(productVariantPricesTable.product_variant_id, variant.id),
        });
        if (!existingVariantPrice) {
            await db.insert(productVariantPricesTable).values({
                product_variant_id: variant.id,
                amount: 1299,
            });
        }

        // Checkout settings fixture
        await db
            .insert(checkoutSettingsTable)
            .values({
                location_id: location.id,
                currency_code: "EUR",
                tax_rate_bps: 700,
                service_fee: 0,
                delivery_base_fee: 350,
                delivery_free_threshold: 2500,
                min_order_amount: 1000,
                is_delivery_enabled: true,
                is_pickup_enabled: true,
            })
            .onConflictDoUpdate({
                target: checkoutSettingsTable.location_id,
                set: {
                    currency_code: "EUR",
                    tax_rate_bps: 700,
                    service_fee: 0,
                    delivery_base_fee: 350,
                    delivery_free_threshold: 2500,
                    min_order_amount: 1000,
                    is_delivery_enabled: true,
                    is_pickup_enabled: true,
                    updated_at: new Date(),
                },
            });

        // Realistic order lifecycle fixture
        const orderNumber = `MVP-${Date.now()}`;
        const [order] = await db
            .insert(customerOrdersTable)
            .values({
                order_number: orderNumber,
                location_id: location.id,
                status: "preparing",
                order_type: "delivery",
                customer_name: "Max Mustermann",
                customer_phone: "+49 176 0000000",
                delivery_street: "Sample Street 5",
                delivery_city: "Berlin",
                delivery_postal_code: "10115",
                delivery_country_code: "DE",
                delivery_instructions: "Ring bell once",
                subtotal: 2598,
                delivery_fee: 350,
                discount_amount: 0,
                tax_amount: 228,
                total: 2948,
                payment_status: "pending",
                notes: "Seeded fixture order",
            })
            .returning();

        if (!order) {
            throw new Error("Failed to seed order");
        }

        const [orderItem] = await db
            .insert(orderItemsTable)
            .values({
                order_id: order.id,
                product_id: product.id,
                product_variant_id: variant.id,
                product_title: product.title,
                variant_title: variant.title,
                quantity: 2,
                unit_price: 1299,
                total_price: 2598,
                special_instructions: "No onions",
            })
            .returning();

        if (!orderItem) {
            throw new Error("Failed to seed order item");
        }

        await db.insert(orderStatusHistoryTable).values([
            { order_id: order.id, to_status: "pending", reason: "Order created" },
            { order_id: order.id, from_status: "pending", to_status: "confirmed", reason: "Accepted by restaurant" },
            { order_id: order.id, from_status: "confirmed", to_status: "preparing", reason: "Kitchen started prep" },
        ]);

        await db.insert(paymentsTable).values({
            order_id: order.id,
            method: "cash",
            status: "pending",
            amount: order.total,
            currency_code: "EUR",
        });

        await db.insert(fulfillmentsTable).values({
            order_id: order.id,
            order_type: order.order_type,
            current_status: order.status,
            estimated_ready_at: new Date(Date.now() + 15 * 60 * 1000),
            estimated_delivery_at: new Date(Date.now() + 45 * 60 * 1000),
        });

        console.log("✅ Seed completed successfully!");
        process.exit(0);
    } catch (err) {
        console.error("❌ Seed failed:", err);
        process.exit(1);
    }
}

main();
