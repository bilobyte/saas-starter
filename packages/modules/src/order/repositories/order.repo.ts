import { Injectable } from "@nestjs/common";
import {
    and,
    checkoutSettingsTable,
    CheckoutSettingsInsert,
    CheckoutSettingsRow,
    CheckoutSettingsUpdate,
    CustomerOrderInsert,
    CustomerOrderRow,
    CustomerOrderUpdate,
    customerOrdersTable,
    desc,
    eq,
    FulfillmentInsert,
    FulfillmentRow,
    FulfillmentUpdate,
    fulfillmentsTable,
    gte,
    inArray,
    lte,
    locationsTable,
    
    modifierOptionsTable,
    OrderItemInsert,
    OrderItemModifierInsert,
    OrderItemModifierRow,
    OrderItemRow,
    OrderStatusHistoryInsert,
    OrderStatusHistoryRow,
    orderStatusHistoryTable,
    orderItemsTable,
    orderItemModifiersTable,
    PaymentInsert,
    PaymentRow,
    PaymentUpdate,
    paymentsTable,
    variantsTable,
    productsTable,
    sql,
} from "@starter/database";
import { DatabaseService, DBExecutor, TxClient } from "../../database";
import { RepositoryError } from "../../common/repository-error";
import type { OrderType } from "@starter/types";

export type OrderInclude = "*" | "items" | "history";

export interface OrderListFilters {
    location_id?: string;
    customer_id?: string;
    status?: string;
    order_type?: OrderType;
    payment_status?: string;
    created_from?: string;
    created_to?: string;
    limit?: number;
    offset?: number;
    include?: OrderInclude[];
}

export interface OrderAggregateItem {
    item: OrderItemRow;
    modifiers: OrderItemModifierRow[];
}

export interface OrderAggregate {
    order: CustomerOrderRow;
    items: OrderAggregateItem[];
    status_history: OrderStatusHistoryRow[];
    payment: PaymentRow | null;
    fulfillment: FulfillmentRow | null;
}

export interface CheckoutVariantLookup {
    product_id: string;
    product_title: string;
    product_variant_id: string;
    variant_title: string;
    unit_price: number;
}

export interface CheckoutModifierOptionLookup {
    modifier_group_id: string;
    modifier_group_name: string;
    modifier_option_id: string;
    modifier_option_name: string;
    price_delta: number;
}

export interface CustomerSummaryAggregate extends Record<string, unknown> {
    customer_id: string | null;
    customer_name: string;
    customer_phone: string;
    total_orders: number;
    total_spent: number;
    last_order_at: Date | string;
}

export interface LocationAnalyticsAggregate {
    orders_today: number;
    delivered_today: number;
    cancelled_today: number;
    revenue_today: number;
    average_order_value: number;
    open_orders: number;
}

export interface OrganizationAnalyticsAggregate extends LocationAnalyticsAggregate {
    active_locations: number;
}

@Injectable()
export class OrderRepo {
    constructor(private readonly database: DatabaseService) { }

    private get db() {
        return this.database.getDb();
    }

    async withTransaction<T>(work: (tx: TxClient) => Promise<T>): Promise<T> {
        return this.db.transaction(async (tx) => work(tx));
    }

    async createOrder(input: CustomerOrderInsert, executor?: DBExecutor): Promise<CustomerOrderRow> {
        const db = executor ?? this.db;
        const [order] = await db.insert(customerOrdersTable).values(input).returning();

        if (!order) {
            throw new RepositoryError({ message: "Failed to create order" });
        }

        return order;
    }

    async createOrderItems(input: OrderItemInsert[], executor?: DBExecutor): Promise<OrderItemRow[]> {
        if (input.length === 0) return [];

        const db = executor ?? this.db;
        return db.insert(orderItemsTable).values(input).returning();
    }

    async createOrderItemModifiers(
        input: OrderItemModifierInsert[],
        executor?: DBExecutor
    ): Promise<OrderItemModifierRow[]> {
        if (input.length === 0) return [];

        const db = executor ?? this.db;
        return db.insert(orderItemModifiersTable).values(input).returning();
    }

    async createStatusHistory(
        input: OrderStatusHistoryInsert | OrderStatusHistoryInsert[],
        executor?: DBExecutor
    ): Promise<OrderStatusHistoryRow[]> {
        const rows = Array.isArray(input) ? input : [input];
        if (rows.length === 0) return [];

        const db = executor ?? this.db;
        return db.insert(orderStatusHistoryTable).values(rows).returning();
    }

    async createPayment(input: PaymentInsert, executor?: DBExecutor): Promise<PaymentRow> {
        const db = executor ?? this.db;
        const [payment] = await db.insert(paymentsTable).values(input).returning();

        if (!payment) {
            throw new RepositoryError({ message: "Failed to create payment" });
        }

        return payment;
    }

    async createFulfillment(input: FulfillmentInsert, executor?: DBExecutor): Promise<FulfillmentRow> {
        const db = executor ?? this.db;
        const [fulfillment] = await db.insert(fulfillmentsTable).values(input).returning();

        if (!fulfillment) {
            throw new RepositoryError({ message: "Failed to create fulfillment" });
        }

        return fulfillment;
    }

    async listOrders(filters: OrderListFilters): Promise<OrderAggregate[]> {
        const where = this.buildWhere(filters);

        const rows = await this.db.query.customerOrdersTable.findMany({
            where,
            orderBy: desc(customerOrdersTable.created_at),
            limit: filters.limit ?? 20,
            offset: filters.offset ?? 0,
            with: {
                items: {
                    with: {
                        modifiers: true,
                    },
                },
                statusHistory: true,
                payments: true,
                fulfillments: true,
            },
        });

        return rows.map((row) => this.toAggregate(row));
    }

    async countOrders(filters: OrderListFilters): Promise<number> {
        const where = this.buildWhere(filters);

        const baseQuery = this.db
            .select({ count: sql<number>`count(*)::int` })
            .from(customerOrdersTable);

        const rows = where
            ? await baseQuery.where(where)
            : await baseQuery;

        return Number(rows[0]?.count ?? 0);
    }

    async listCustomerSummariesByLocation(locationId: string): Promise<CustomerSummaryAggregate[]> {
        const rows = await this.db.execute<CustomerSummaryAggregate>(sql`
            select
                customer_id,
                customer_name,
                customer_phone,
                count(*)::int as total_orders,
                coalesce(sum(total), 0)::int as total_spent,
                max(created_at) as last_order_at
            from ordering.customer_order
            where location_id = ${locationId}::uuid
            group by customer_id, customer_name, customer_phone
            order by max(created_at) desc
        `);

        return rows;
    }

    async getLocationAnalyticsSummary(locationId: string, from: Date): Promise<LocationAnalyticsAggregate> {
        const [today] = await this.db.execute<{
            orders_today: number;
            delivered_today: number;
            cancelled_today: number;
            revenue_today: number;
            average_order_value: number;
        }>(sql`
            select
                count(*)::int as orders_today,
                count(*) filter (where status = 'delivered')::int as delivered_today,
                count(*) filter (where status = 'cancelled')::int as cancelled_today,
                coalesce(sum(total), 0)::int as revenue_today,
                coalesce(avg(total), 0)::int as average_order_value
            from ordering.customer_order
            where location_id = ${locationId}::uuid
              and created_at >= ${from}
        `);

        const [open] = await this.db.execute<{ open_orders: number }>(sql`
            select count(*)::int as open_orders
            from ordering.customer_order
            where location_id = ${locationId}::uuid
              and status in ('pending', 'confirmed', 'preparing', 'ready', 'on_the_way')
        `);

        return {
            orders_today: Number(today?.orders_today ?? 0),
            delivered_today: Number(today?.delivered_today ?? 0),
            cancelled_today: Number(today?.cancelled_today ?? 0),
            revenue_today: Number(today?.revenue_today ?? 0),
            average_order_value: Number(today?.average_order_value ?? 0),
            open_orders: Number(open?.open_orders ?? 0),
        };
    }

    async getOrganizationAnalyticsSummary(from: Date): Promise<OrganizationAnalyticsAggregate> {
        const [today] = await this.db.execute<{
            orders_today: number;
            delivered_today: number;
            cancelled_today: number;
            revenue_today: number;
            average_order_value: number;
        }>(sql`
            select
                count(*)::int as orders_today,
                count(*) filter (where status = 'delivered')::int as delivered_today,
                count(*) filter (where status = 'cancelled')::int as cancelled_today,
                coalesce(sum(total), 0)::int as revenue_today,
                coalesce(avg(total), 0)::int as average_order_value
            from ordering.customer_order
            where created_at >= ${from}
        `);

        const [open] = await this.db.execute<{ open_orders: number }>(sql`
            select count(*)::int as open_orders
            from ordering.customer_order
            where status in ('pending', 'confirmed', 'preparing', 'ready', 'on_the_way')
        `);

        const [activeLocations] = await this.db
            .select({ count: sql<number>`count(*)::int` })
            .from(locationsTable)
            .where(eq(locationsTable.is_active, true));

        return {
            orders_today: Number(today?.orders_today ?? 0),
            delivered_today: Number(today?.delivered_today ?? 0),
            cancelled_today: Number(today?.cancelled_today ?? 0),
            revenue_today: Number(today?.revenue_today ?? 0),
            average_order_value: Number(today?.average_order_value ?? 0),
            open_orders: Number(open?.open_orders ?? 0),
            active_locations: Number(activeLocations?.count ?? 0),
        };
    }

    async getOrderById(orderId: string): Promise<OrderAggregate | null> {
        const row = await this.db.query.customerOrdersTable.findFirst({
            where: eq(customerOrdersTable.id, orderId),
            with: {
                items: {
                    with: {
                        modifiers: true,
                    },
                },
                statusHistory: {
                    orderBy: desc(orderStatusHistoryTable.created_at),
                },
                payments: true,
                fulfillments: true,
            },
        });

        if (!row) return null;

        return this.toAggregate(row);
    }

    async updateOrder(orderId: string, input: CustomerOrderUpdate): Promise<CustomerOrderRow> {
        const [order] = await this.db
            .update(customerOrdersTable)
            .set(input)
            .where(eq(customerOrdersTable.id, orderId))
            .returning();

        if (!order) {
            throw new RepositoryError({ message: `Failed to update order ${orderId}` });
        }

        return order;
    }

    async getPaymentByOrderId(orderId: string): Promise<PaymentRow | null> {
        const payment = await this.db.query.paymentsTable.findFirst({
            where: eq(paymentsTable.order_id, orderId),
        });

        return payment ?? null;
    }

    async updatePaymentByOrderId(orderId: string, input: PaymentUpdate): Promise<PaymentRow> {
        const [payment] = await this.db
            .update(paymentsTable)
            .set(input)
            .where(eq(paymentsTable.order_id, orderId))
            .returning();

        if (!payment) {
            throw new RepositoryError({ message: `Failed to update payment for order ${orderId}` });
        }

        return payment;
    }

    async getFulfillmentByOrderId(orderId: string): Promise<FulfillmentRow | null> {
        const fulfillment = await this.db.query.fulfillmentsTable.findFirst({
            where: eq(fulfillmentsTable.order_id, orderId),
        });

        return fulfillment ?? null;
    }

    async updateFulfillmentByOrderId(orderId: string, input: FulfillmentUpdate): Promise<FulfillmentRow> {
        const [fulfillment] = await this.db
            .update(fulfillmentsTable)
            .set(input)
            .where(eq(fulfillmentsTable.order_id, orderId))
            .returning();

        if (!fulfillment) {
            throw new RepositoryError({ message: `Failed to update fulfillment for order ${orderId}` });
        }

        return fulfillment;
    }

    async getCheckoutSettingsByLocation(locationId: string): Promise<CheckoutSettingsRow | null> {
        const settings = await this.db.query.checkoutSettingsTable.findFirst({
            where: eq(checkoutSettingsTable.location_id, locationId),
        });

        return settings ?? null;
    }

    async upsertCheckoutSettingsByLocation(
        locationId: string,
        input: Partial<Omit<CheckoutSettingsInsert, "location_id"> & CheckoutSettingsUpdate>
    ): Promise<CheckoutSettingsRow> {
        const existing = await this.getCheckoutSettingsByLocation(locationId);

        if (!existing) {
            const [created] = await this.db
                .insert(checkoutSettingsTable)
                .values({
                    location_id: locationId,
                    currency_code: input.currency_code ?? "EUR",
                    tax_rate_bps: input.tax_rate_bps ?? 0,
                    service_fee: input.service_fee ?? 0,
                    delivery_base_fee: input.delivery_base_fee ?? 0,
                    delivery_free_threshold: input.delivery_free_threshold ?? 0,
                    min_order_amount: input.min_order_amount ?? 0,
                    is_delivery_enabled: input.is_delivery_enabled ?? true,
                    is_pickup_enabled: input.is_pickup_enabled ?? true,
                })
                .returning();

            if (!created) {
                throw new RepositoryError({ message: `Failed to create checkout settings for location ${locationId}` });
            }

            return created;
        }

        const [updated] = await this.db
            .update(checkoutSettingsTable)
            .set(input)
            .where(eq(checkoutSettingsTable.location_id, locationId))
            .returning();

        if (!updated) {
            throw new RepositoryError({ message: `Failed to update checkout settings for location ${locationId}` });
        }

        return updated;
    }

    async resolveCheckoutVariant(
        productId: string,
        productVariantId?: string | null
    ): Promise<CheckoutVariantLookup | null> {
        if (productVariantId) {
            const byId = await this.findCheckoutVariant(
                and(
                    eq(variantsTable.id, productVariantId),
                    eq(variantsTable.product_id, productId),
                    eq(variantsTable.is_active, true)
                )
            );

            if (byId) return byId;
        }

        const defaultVariant = await this.findCheckoutVariant(
            and(
                eq(variantsTable.product_id, productId),
                eq(variantsTable.is_active, true),
                eq(variantsTable.is_default, true)
            )
        );

        if (defaultVariant) return defaultVariant;

        return this.findCheckoutVariant(
            and(
                eq(variantsTable.product_id, productId),
                eq(variantsTable.is_active, true)
            )
        );
    }

 

    private async findCheckoutVariant(condition: any): Promise<CheckoutVariantLookup | null> {
        const rows = await this.db
            .select({
                product_id: productsTable.id,
                // product_title: productsTable.title,
                product_variant_id: variantsTable.id,
                // variant_title: variantsTable.title,
                // unit_price: variantsTable.price_id,
            })
            .from(variantsTable)
            .innerJoin(productsTable, eq(productsTable.id, variantsTable.product_id))
            .where(condition)
            .orderBy(desc(variantsTable.is_default))
            .limit(1);
        // @ts-ignore
        return rows[0] ?? null;
    }

    private buildWhere(filters: OrderListFilters) {
        const conditions: any[] = [];

        if (filters.location_id) {
            conditions.push(eq(customerOrdersTable.location_id, filters.location_id));
        }

        if (filters.customer_id) {
            conditions.push(eq(customerOrdersTable.customer_id, filters.customer_id));
        }

        if (filters.status) {
            conditions.push(eq(customerOrdersTable.status, filters.status as any));
        }

        if (filters.order_type) {
            conditions.push(eq(customerOrdersTable.order_type, filters.order_type));
        }

        if (filters.payment_status) {
            conditions.push(eq(customerOrdersTable.payment_status, filters.payment_status as any));
        }

        if (filters.created_from) {
            conditions.push(gte(customerOrdersTable.created_at, new Date(filters.created_from)));
        }

        if (filters.created_to) {
            conditions.push(lte(customerOrdersTable.created_at, new Date(filters.created_to)));
        }

        if (conditions.length === 0) return undefined;

        return and(...conditions);
    }

    private toAggregate(row: any): OrderAggregate {
        return {
            order: row,
            items: (row.items ?? []).map((item: any) => ({
                item,
                modifiers: item.modifiers ?? [],
            })),
            status_history: row.statusHistory ?? [],
            payment: row.payments?.[0] ?? null,
            fulfillment: row.fulfillments?.[0] ?? null,
        };
    }
}
