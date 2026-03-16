// import { Injectable } from "@nestjs/common";
// import {
//     CheckoutQuoteDto,
//     CheckoutQuoteRequestDto,
//     CheckoutSettingsDto,
//     CheckoutValidationErrorDto,
//     UpdateCheckoutSettingsDto,
// } from "@starter/types";
// import { OrderRepo } from "../repositories/order.repo";
// import { toCheckoutSettingsDto } from "../mappers";

// export interface CalculatedOrderItemModifier {
//     modifier_group_id: string;
//     modifier_group_name: string;
//     modifier_option_id: string;
//     modifier_option_name: string;
//     price_delta: number;
// }

// export interface CalculatedOrderItem {
//     product_id: string;
//     product_variant_id: string;
//     product_title: string;
//     variant_title: string;
//     quantity: number;
//     unit_price: number;
//     total_price: number;
//     special_instructions?: string | null;
//     modifiers: CalculatedOrderItemModifier[];
// }

// export interface CheckoutCalculationResult {
//     quote: CheckoutQuoteDto;
//     currency_code: string;
//     items: CalculatedOrderItem[];
// }

// @Injectable()
// export class CheckoutService {
//     constructor(private readonly orderRepo: OrderRepo) { }

//     async getSettings(locationId: string): Promise<CheckoutSettingsDto> {
//         const settings = await this.orderRepo.getCheckoutSettingsByLocation(locationId);

//         if (!settings) {
//             const created = await this.orderRepo.upsertCheckoutSettingsByLocation(locationId, {});
//             return toCheckoutSettingsDto(created);
//         }

//         return toCheckoutSettingsDto(settings);
//     }

//     async updateSettings(locationId: string, input: UpdateCheckoutSettingsDto): Promise<CheckoutSettingsDto> {
//         const settings = await this.orderRepo.upsertCheckoutSettingsByLocation(locationId, input);
//         return toCheckoutSettingsDto(settings);
//     }

//     async quote(input: CheckoutQuoteRequestDto): Promise<CheckoutQuoteDto> {
//         const result = await this.calculate(input);
//         return result.quote;
//     }

//     async calculate(input: CheckoutQuoteRequestDto): Promise<CheckoutCalculationResult> {
//         const settings = await this.orderRepo.getCheckoutSettingsByLocation(input.location_id);
//         const errors: CheckoutValidationErrorDto[] = [];

//         if (!settings) {
//             return {
//                 quote: {
//                     location_id: input.location_id,
//                     order_type: input.order_type,
//                     totals: {
//                         subtotal: 0,
//                         delivery_fee: 0,
//                         discount_amount: 0,
//                         tax_amount: 0,
//                         total: 0,
//                     },
//                     errors: [
//                         {
//                             code: "CHECKOUT_LOCATION_NOT_AVAILABLE",
//                             message: "Checkout settings are missing for this location",
//                         },
//                     ],
//                 },
//                 currency_code: "EUR",
//                 items: [],
//             };
//         }

//         if (input.order_type === "delivery" && !settings.is_delivery_enabled) {
//             errors.push({
//                 code: "CHECKOUT_LOCATION_NOT_AVAILABLE",
//                 message: "Delivery is disabled for this location",
//                 field: "order_type",
//             });
//         }

//         if (input.order_type === "pickup" && !settings.is_pickup_enabled) {
//             errors.push({
//                 code: "CHECKOUT_LOCATION_NOT_AVAILABLE",
//                 message: "Pickup is disabled for this location",
//                 field: "order_type",
//             });
//         }

//         const pricedItems: CalculatedOrderItem[] = [];

//         for (const [index, item] of input.items.entries()) {
//             if (item.quantity <= 0) {
//                 errors.push({
//                     code: "CHECKOUT_INVALID_ITEM",
//                     message: "Quantity must be greater than zero",
//                     field: `items.${index}.quantity`,
//                 });
//                 continue;
//             }

//             const variant = await this.orderRepo.resolveCheckoutVariant(
//                 item.product_id,
//                 item.product_variant_id
//             );

//             if (!variant) {
//                 errors.push({
//                     code: "CHECKOUT_INVALID_ITEM",
//                     message: "Product variant could not be resolved",
//                     field: `items.${index}.product_variant_id`,
//                 });
//                 continue;
//             }

//             const modifierIds = [...new Set(item.modifier_option_ids ?? [])];
//             // const modifiers = await this.orderRepo.listModifierOptionsByIds(modifierIds);

//             if (modifiers.length !== modifierIds.length) {
//                 errors.push({
//                     code: "CHECKOUT_INVALID_ITEM",
//                     message: "One or more modifier options are invalid",
//                     field: `items.${index}.modifier_option_ids`,
//                 });
//                 continue;
//             }

//             const modifierDelta = modifiers.reduce((acc, entry) => acc + entry.price_delta, 0);
//             const unitPrice = variant.unit_price + modifierDelta;
//             const totalPrice = unitPrice * item.quantity;

//             pricedItems.push({
//                 product_id: variant.product_id,
//                 product_variant_id: variant.product_variant_id,
//                 product_title: variant.product_title,
//                 variant_title: variant.variant_title,
//                 quantity: item.quantity,
//                 unit_price: unitPrice,
//                 total_price: totalPrice,
//                 special_instructions: item.special_instructions,
//                 modifiers: modifiers.map((modifier) => ({
//                     modifier_group_id: modifier.modifier_group_id,
//                     modifier_group_name: modifier.modifier_group_name,
//                     modifier_option_id: modifier.modifier_option_id,
//                     modifier_option_name: modifier.modifier_option_name,
//                     price_delta: modifier.price_delta,
//                 })),
//             });
//         }

//         const subtotal = pricedItems.reduce((acc, item) => acc + item.total_price, 0);
//         const discountAmount = 0;

//         if (subtotal < settings.min_order_amount) {
//             errors.push({
//                 code: "CHECKOUT_MIN_ORDER_NOT_MET",
//                 message: `Minimum order amount is ${settings.min_order_amount}`,
//                 field: "items",
//             });
//         }

//         const deliveryFee = this.calculateDeliveryFee({
//             subtotal,
//             order_type: input.order_type,
//             delivery_base_fee: settings.delivery_base_fee,
//             delivery_free_threshold: settings.delivery_free_threshold,
//             service_fee: settings.service_fee,
//         });

//         const taxableBase = subtotal + deliveryFee - discountAmount;
//         const taxAmount = Math.round(taxableBase * (settings.tax_rate_bps / 10_000));
//         const total = taxableBase + taxAmount;

//         return {
//             quote: {
//                 location_id: input.location_id,
//                 order_type: input.order_type,
//                 totals: {
//                     subtotal,
//                     delivery_fee: deliveryFee,
//                     discount_amount: discountAmount,
//                     tax_amount: taxAmount,
//                     total,
//                 },
//                 errors,
//             },
//             currency_code: settings.currency_code,
//             items: pricedItems,
//         };
//     }

//     private calculateDeliveryFee(input: {
//         subtotal: number;
//         order_type: "pickup" | "delivery";
//         delivery_base_fee: number;
//         delivery_free_threshold: number;
//         service_fee: number;
//     }): number {
//         if (input.order_type !== "delivery") {
//             return input.service_fee;
//         }

//         const deliveryComponent =
//             input.subtotal >= input.delivery_free_threshold
//                 ? 0
//                 : input.delivery_base_fee;

//         return deliveryComponent + input.service_fee;
//     }
// }
