import { type InferInsertModel, type InferSelectModel } from "drizzle-orm";
import {
    checkoutSettingsTable,
    customerOrdersTable,
    fulfillmentsTable,
    orderItemModifiersTable,
    orderItemsTable,
    orderStatusHistoryTable,
    paymentsTable,
} from "./ordering";

// ============================================================
// CUSTOMER ORDER
// ============================================================

export type CustomerOrderSelect = InferSelectModel<typeof customerOrdersTable>;
export type CustomerOrderRow = CustomerOrderSelect;
export type CustomerOrderInsert = InferInsertModel<typeof customerOrdersTable>;
export type CustomerOrderUpdate = Partial<CustomerOrderInsert>;

// ============================================================
// ORDER ITEM
// ============================================================

export type OrderItemSelect = InferSelectModel<typeof orderItemsTable>;
export type OrderItemRow = OrderItemSelect;
export type OrderItemInsert = InferInsertModel<typeof orderItemsTable>;
export type OrderItemUpdate = Partial<OrderItemInsert>;

// ============================================================
// ORDER ITEM MODIFIER
// ============================================================

export type OrderItemModifierSelect = InferSelectModel<typeof orderItemModifiersTable>;
export type OrderItemModifierRow = OrderItemModifierSelect;
export type OrderItemModifierInsert = InferInsertModel<typeof orderItemModifiersTable>;
export type OrderItemModifierUpdate = Partial<OrderItemModifierInsert>;

// ============================================================
// ORDER STATUS HISTORY
// ============================================================

export type OrderStatusHistorySelect = InferSelectModel<typeof orderStatusHistoryTable>;
export type OrderStatusHistoryRow = OrderStatusHistorySelect;
export type OrderStatusHistoryInsert = InferInsertModel<typeof orderStatusHistoryTable>;
export type OrderStatusHistoryUpdate = Partial<OrderStatusHistoryInsert>;

// ============================================================
// PAYMENT
// ============================================================

export type PaymentSelect = InferSelectModel<typeof paymentsTable>;
export type PaymentRow = PaymentSelect;
export type PaymentInsert = InferInsertModel<typeof paymentsTable>;
export type PaymentUpdate = Partial<PaymentInsert>;

// ============================================================
// FULFILLMENT
// ============================================================

export type FulfillmentSelect = InferSelectModel<typeof fulfillmentsTable>;
export type FulfillmentRow = FulfillmentSelect;
export type FulfillmentInsert = InferInsertModel<typeof fulfillmentsTable>;
export type FulfillmentUpdate = Partial<FulfillmentInsert>;

// ============================================================
// CHECKOUT SETTINGS
// ============================================================

export type CheckoutSettingsSelect = InferSelectModel<typeof checkoutSettingsTable>;
export type CheckoutSettingsRow = CheckoutSettingsSelect;
export type CheckoutSettingsInsert = InferInsertModel<typeof checkoutSettingsTable>;
export type CheckoutSettingsUpdate = Partial<CheckoutSettingsInsert>;
