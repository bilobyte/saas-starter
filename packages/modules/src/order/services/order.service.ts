// import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
// import {
//     AnalyticsSummaryDto,
//     CustomerSummaryDto,
//     CreateOrderDto,
//     OrderDto,
//     OrderStatusHistoryDto,
//     PaginatedResponse,
//     UpdateOrderDto,
// } from "@starter/types";
// import { CheckoutService } from "./checkout.service";
// import { FulfillmentService } from "./fulfillment.service";
// import { toOrderDto, toOrderStatusHistoryDto } from "../mappers";
// import { OrderListFilters, OrderRepo } from "../repositories/order.repo";

// @Injectable()
// export class OrderService {
//     constructor(
//         private readonly orderRepo: OrderRepo,
//         private readonly checkoutService: CheckoutService,
//         private readonly fulfillmentService: FulfillmentService
//     ) { }

//     async list(params: OrderListFilters): Promise<PaginatedResponse<{ orders: OrderDto[] }>> {
//         const [rows, total] = await Promise.all([
//             this.orderRepo.listOrders(params),
//             this.orderRepo.countOrders(params),
//         ]);

//         return {
//             orders: rows.map(toOrderDto),
//             total,
//             offset: params.offset ?? 0,
//             limit: params.limit ?? 20,
//         };
//     }

//     async listCustomerSummariesByLocation(
//         locationId: string,
//         params: { limit?: number; offset?: number }
//     ): Promise<PaginatedResponse<{ customers: CustomerSummaryDto[] }>> {
//         const limit = params.limit ?? 20;
//         const offset = params.offset ?? 0;

//         const rows = await this.orderRepo.listCustomerSummariesByLocation(locationId);
//         const total = rows.length;
//         const pageRows = rows.slice(offset, offset + limit);

//         return {
//             customers: pageRows.map((row) => ({
//                 customer_id: row.customer_id,
//                 customer_name: row.customer_name,
//                 customer_phone: row.customer_phone,
//                 total_orders: row.total_orders,
//                 total_spent: row.total_spent,
//                 last_order_at: new Date(row.last_order_at).toISOString(),
//             })),
//             total,
//             offset,
//             limit,
//         };
//     }

//     async getLocationAnalyticsSummary(locationId: string): Promise<AnalyticsSummaryDto> {
//         const from = this.getStartOfDayUtc();
//         const summary = await this.orderRepo.getLocationAnalyticsSummary(locationId, from);
//         return {
//             location_id: locationId,
//             orders_today: summary.orders_today,
//             open_orders: summary.open_orders,
//             delivered_today: summary.delivered_today,
//             revenue_today: summary.revenue_today,
//             average_order_value: summary.average_order_value,
//             cancellation_rate: this.calculateCancellationRate(summary.cancelled_today, summary.orders_today),
//         };
//     }

//     async getOrganizationAnalyticsSummary(): Promise<AnalyticsSummaryDto> {
//         const from = this.getStartOfDayUtc();
//         const summary = await this.orderRepo.getOrganizationAnalyticsSummary(from);
//         return {
//             orders_today: summary.orders_today,
//             open_orders: summary.open_orders,
//             delivered_today: summary.delivered_today,
//             revenue_today: summary.revenue_today,
//             average_order_value: summary.average_order_value,
//             cancellation_rate: this.calculateCancellationRate(summary.cancelled_today, summary.orders_today),
//             active_locations: summary.active_locations,
//         };
//     }

//     async getById(orderId: string): Promise<OrderDto> {
//         const aggregate = await this.orderRepo.getOrderById(orderId);

//         if (!aggregate) {
//             throw new NotFoundException(`Order ${orderId} not found`);
//         }

//         return toOrderDto(aggregate);
//     }

//     async listStatusHistory(orderId: string): Promise<OrderStatusHistoryDto[]> {
//         const aggregate = await this.orderRepo.getOrderById(orderId);

//         if (!aggregate) {
//             throw new NotFoundException(`Order ${orderId} not found`);
//         }

//         return aggregate.status_history.map(toOrderStatusHistoryDto);
//     }

//     async listByCustomer(customerId: string, params: OrderListFilters): Promise<PaginatedResponse<{ orders: OrderDto[] }>> {
//         return this.list({
//             ...params,
//             customer_id: customerId,
//         });
//     }

//     async getByIdForCustomer(orderId: string, customerId: string): Promise<OrderDto> {
//         const aggregate = await this.orderRepo.getOrderById(orderId);

//         if (!aggregate || aggregate.order.customer_id !== customerId) {
//             throw new NotFoundException(`Order ${orderId} not found`);
//         }

//         return toOrderDto(aggregate);
//     }

//     async listStatusHistoryForCustomer(orderId: string, customerId: string): Promise<OrderStatusHistoryDto[]> {
//         const aggregate = await this.orderRepo.getOrderById(orderId);

//         if (!aggregate || aggregate.order.customer_id !== customerId) {
//             throw new NotFoundException(`Order ${orderId} not found`);
//         }

//         return aggregate.status_history.map(toOrderStatusHistoryDto);
//     }

//     async create(input: CreateOrderDto, context?: { customer_id?: string | null }): Promise<OrderDto> {
//         const calculation = await this.checkoutService.calculate({
//             location_id: input.location_id,
//             order_type: input.order_type,
//             items: input.items,
//             promo_code: input.promo_code,
//             delivery_address: input.delivery_address,
//         });

//         if (calculation.quote.errors.length > 0) {
//             throw new BadRequestException({
//                 code: "CHECKOUT_INVALID_ITEM",
//                 errors: calculation.quote.errors,
//             });
//         }

//         const order = await this.orderRepo.withTransaction(async (tx) => {

//             const createdOrder = await this.orderRepo.createOrder(
//                 {
//                     order_number: this.generateOrderNumber(),
//                     location_id: input.location_id,
//                     customer_id: context?.customer_id ?? null,
//                     status: "pending",
//                     order_type: input.order_type,
//                     customer_name: input.customer_name,
//                     customer_phone: input.customer_phone,
//                     delivery_street: input.delivery_address?.street,
//                     delivery_city: input.delivery_address?.city,
//                     delivery_postal_code: input.delivery_address?.postal_code,
//                     delivery_country_code: input.delivery_address?.country_code,
//                     delivery_instructions: input.delivery_address?.instructions,
//                     subtotal: calculation.quote.totals.subtotal,
//                     delivery_fee: calculation.quote.totals.delivery_fee,
//                     discount_amount: calculation.quote.totals.discount_amount,
//                     tax_amount: calculation.quote.totals.tax_amount,
//                     total: calculation.quote.totals.total,
//                     payment_status: "pending",
//                     notes: input.notes,
//                 },
//                 tx
//             );

//             const createdItems = await this.orderRepo.createOrderItems(
//                 calculation.items.map((item) => ({
//                     order_id: createdOrder.id,
//                     product_id: item.product_id,
//                     product_variant_id: item.product_variant_id,
//                     product_title: item.product_title,
//                     variant_title: item.variant_title,
//                     quantity: item.quantity,
//                     unit_price: item.unit_price,
//                     total_price: item.total_price,
//                     special_instructions: item.special_instructions,
//                 })),
//                 tx
//             );

//             const modifierRows = createdItems.flatMap((createdItem, index) => {
//                 const source = calculation.items[index];
//                 if (!source) return [];

//                 return source.modifiers.map((modifier) => ({
//                     order_item_id: createdItem.id,
//                     modifier_group_id: modifier.modifier_group_id,
//                     modifier_group_name: modifier.modifier_group_name,
//                     modifier_option_id: modifier.modifier_option_id,
//                     modifier_option_name: modifier.modifier_option_name,
//                     price_delta: modifier.price_delta,
//                 }));
//             });

//             await this.orderRepo.createOrderItemModifiers(modifierRows, tx);

//             await this.orderRepo.createStatusHistory(
//                 {
//                     order_id: createdOrder.id,
//                     from_status: null,
//                     to_status: "pending",
//                     reason: "Order created",
//                 },
//                 tx
//             );

//             await this.orderRepo.createPayment(
//                 {
//                     order_id: createdOrder.id,
//                     method: "cash",
//                     status: "pending",
//                     amount: createdOrder.total,
//                     currency_code: calculation.currency_code,
//                 },
//                 tx
//             );

//             await this.orderRepo.createFulfillment(
//                 {
//                     order_id: createdOrder.id,
//                     order_type: createdOrder.order_type,
//                     current_status: createdOrder.status,
//                 },
//                 tx
//             );

//             return createdOrder;
//         });

//         const created = await this.orderRepo.getOrderById(order.id);
//         if (!created) {
//             throw new NotFoundException(`Order ${order.id} not found after creation`);
//         }

//         return toOrderDto(created);
//     }

//     async update(orderId: string, input: UpdateOrderDto): Promise<OrderDto> {
//         const current = await this.orderRepo.getOrderById(orderId);
//         if (!current) {
//             throw new NotFoundException(`Order ${orderId} not found`);
//         }

//         if (input.status && input.status !== current.order.status) {
//             await this.fulfillmentService.updateStatus(orderId, {
//                 status: input.status,
//             });
//         }

//         if (input.notes !== undefined) {
//             await this.orderRepo.updateOrder(orderId, {
//                 notes: input.notes,
//             });
//         }

//         return this.getById(orderId);
//     }

//     private generateOrderNumber(): string {
//         const ts = Date.now().toString(36).toUpperCase();
//         const rnd = Math.random().toString(36).slice(2, 7).toUpperCase();

//         return `ORD-${ts}-${rnd}`;
//     }

//     private getStartOfDayUtc(): Date {
//         const now = new Date();
//         return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0));
//     }

//     private calculateCancellationRate(cancelled: number, total: number): number {
//         if (total <= 0) return 0;
//         return Math.round((cancelled / total) * 1000) / 10;
//     }
// }
