// import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
// import type { MarkPaymentFailedDto, MarkPaymentReceivedDto, PaymentDto } from "@starter/types";
// import { OrderRepo } from "../repositories/order.repo";
// import { toPaymentDto } from "../mappers";

// @Injectable()
// export class PaymentService {
//     constructor(private readonly orderRepo: OrderRepo) { }

//     async getByOrderId(orderId: string): Promise<PaymentDto> {
//         const payment = await this.orderRepo.getPaymentByOrderId(orderId);

//         if (!payment) {
//             throw new NotFoundException(`Payment for order ${orderId} not found`);
//         }

//         return toPaymentDto(payment);
//     }

//     async markReceived(orderId: string, input: MarkPaymentReceivedDto): Promise<PaymentDto> {
//         const current = await this.orderRepo.getPaymentByOrderId(orderId);

//         if (!current) {
//             throw new NotFoundException(`Payment for order ${orderId} not found`);
//         }

//         if (current.status === "received") {
//             throw new ConflictException("PAYMENT_ALREADY_RECEIVED");
//         }

//         if (current.status !== "pending") {
//             throw new ConflictException("PAYMENT_NOT_PENDING");
//         }

//         const payment = await this.orderRepo.updatePaymentByOrderId(orderId, {
//             status: "received",
//             received_by_user_id: input.received_by_user_id,
//             received_at: new Date(),
//             failure_reason: null,
//         });

//         await this.orderRepo.updateOrder(orderId, {
//             payment_status: "received",
//         });

//         return toPaymentDto(payment);
//     }

//     async markFailed(orderId: string, input: MarkPaymentFailedDto): Promise<PaymentDto> {
//         const current = await this.orderRepo.getPaymentByOrderId(orderId);

//         if (!current) {
//             throw new NotFoundException(`Payment for order ${orderId} not found`);
//         }

//         if (current.status === "received") {
//             throw new ConflictException("PAYMENT_ALREADY_RECEIVED");
//         }

//         if (current.status !== "pending") {
//             throw new ConflictException("PAYMENT_NOT_PENDING");
//         }

//         const payment = await this.orderRepo.updatePaymentByOrderId(orderId, {
//             status: "failed",
//             failure_reason: input.failure_reason,
//         });

//         await this.orderRepo.updateOrder(orderId, {
//             payment_status: "failed",
//         });

//         return toPaymentDto(payment);
//     }
// }
