// import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
// import type { FulfillmentDto, OrderStatus, UpdateFulfillmentStatusDto } from "@starter/types";
// import { OrderRepo } from "../repositories/order.repo";
// import { toFulfillmentDto } from "../mappers";

// const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
//     pending: ["confirmed", "cancelled"],
//     confirmed: ["preparing", "cancelled"],
//     preparing: ["ready", "cancelled"],
//     ready: ["on_the_way", "delivered", "cancelled"],
//     on_the_way: ["delivered", "cancelled"],
//     delivered: [],
//     cancelled: [],
// };

// @Injectable()
// export class FulfillmentService {
//     constructor(private readonly orderRepo: OrderRepo) { }

//     async getByOrderId(orderId: string): Promise<FulfillmentDto> {
//         const aggregate = await this.orderRepo.getOrderById(orderId);

//         if (!aggregate) {
//             throw new NotFoundException(`Order ${orderId} not found`);
//         }

//         const fulfillment = aggregate.fulfillment;
//         if (!fulfillment) {
//             throw new NotFoundException(`Fulfillment for order ${orderId} not found`);
//         }

//         return toFulfillmentDto(fulfillment, aggregate.status_history);
//     }

//     async updateStatus(
//         orderId: string,
//         input: UpdateFulfillmentStatusDto,
//         changedByUserId?: string
//     ): Promise<FulfillmentDto> {
//         const aggregate = await this.orderRepo.getOrderById(orderId);

//         if (!aggregate) {
//             throw new NotFoundException(`Order ${orderId} not found`);
//         }

//         const fromStatus = aggregate.order.status;
//         const toStatus = input.status;

//         if (!this.isTransitionAllowed(fromStatus, toStatus)) {
//             throw new BadRequestException(
//                 `ORDER_INVALID_STATUS_TRANSITION: ${fromStatus} -> ${toStatus}`
//             );
//         }

//         await this.orderRepo.updateOrder(orderId, {
//             status: toStatus,
//         });

//         const [historyRow] = await this.orderRepo.createStatusHistory({
//             order_id: orderId,
//             from_status: fromStatus,
//             to_status: toStatus,
//             changed_by_user_id: changedByUserId,
//             reason: input.reason,
//         });

//         const existingFulfillment = await this.orderRepo.getFulfillmentByOrderId(orderId);

//         const fulfillment = existingFulfillment
//             ? await this.orderRepo.updateFulfillmentByOrderId(orderId, {
//                 current_status: toStatus,
//             })
//             : await this.orderRepo.createFulfillment({
//                 order_id: orderId,
//                 order_type: aggregate.order.order_type,
//                 current_status: toStatus,
//             });

//         const nextHistory = historyRow
//             ? [...aggregate.status_history, historyRow]
//             : aggregate.status_history;

//         return toFulfillmentDto(fulfillment, nextHistory);
//     }

//     isTransitionAllowed(from: OrderStatus, to: OrderStatus): boolean {
//         if (from === to) return false;

//         const allowed = ORDER_STATUS_TRANSITIONS[from];
//         return allowed.includes(to);
//     }
// }
