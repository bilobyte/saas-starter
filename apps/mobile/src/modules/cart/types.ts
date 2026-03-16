/**
 * Cart Module Types
 * 
 * These types are mobile-specific for cart state management.
 * Shared types come from @starter/types.
 */

import { PublicModifierOption } from "@starter/types";
import { Product, ProductVariant } from "@/modules/catalog/types";

// ============================================================
// SELECTED MODIFIER
// ============================================================

export interface SelectedModifier {
    group_id: string;
    group_name: string;
    option: PublicModifierOption;
}

// ============================================================
// CART ITEM
// ============================================================

export interface CartItem {
    /** Unique cart item ID (e.g., "cart-{timestamp}-{random}") */
    id: string;
    /** The menu item being ordered */
    product: Product;
    /** Selected variant (size, etc.) */
    variant?: ProductVariant;
    /** Selected modifiers/extras */
    selected_modifiers: SelectedModifier[];
    /** Quantity ordered */
    quantity: number;
    /** Special instructions from customer */
    special_instructions?: string;
    /** Price per unit in cents (includes variant + modifiers) */
    unit_price: number;
    /** Total price in cents (unit_price * quantity) */
    total_price: number;
    /** When the item was added to cart */
    added_at: string;
}

// ============================================================
// CART
// ============================================================

export interface Cart {
    /** All items in the cart */
    items: CartItem[];
    /** Total number of items (sum of quantities) */
    item_count: number;
    /** Sum of all item total_price in cents */
    subtotal: number;
    /** Delivery fee in cents (0 if free delivery threshold met) */
    delivery_fee: number;
    /** Discount amount in cents */
    discount_amount: number;
    /** Final total in cents (subtotal + delivery_fee - discount_amount) */
    total: number;
    /** Applied promo code */
    promo_code?: string;
}

// ============================================================
// INPUT TYPES
// ============================================================

export interface AddToCartInput {
    product: Product;
    variant?: ProductVariant;
    selected_modifiers?: SelectedModifier[];
    quantity: number;
    special_instructions?: string;
}

// ============================================================
// CONTEXT VALUE
// ============================================================

export interface CartContextValue {
    /** Current cart state */
    cart: Cart;
    /** Whether cart is loading from storage */
    isLoading: boolean;
    /** Add a new item to cart */
    addItem: (input: AddToCartInput) => void;
    /** Update quantity of an existing cart item */
    updateItemQuantity: (cartItemId: string, quantity: number) => void;
    /** Remove an item from cart */
    removeItem: (cartItemId: string) => void;
    /** Update modifiers for a cart item */
    updateItemModifiers: (cartItemId: string, modifiers: SelectedModifier[]) => void;
    /** Update special instructions for a cart item */
    updateSpecialInstructions: (cartItemId: string, instructions: string) => void;
    /** Clear all items from cart */
    clearCart: () => void;
    /** Apply a promo code (returns success status) */
    applyPromoCode: (code: string) => Promise<boolean>;
    /** Remove applied promo code */
    removePromoCode: () => void;
}

// ============================================================
// CONSTANTS
// ============================================================

/** Free delivery threshold in cents (€25) */
export const FREE_DELIVERY_THRESHOLD = 2500;

/** Default delivery fee in cents (€3.50) */
export const DEFAULT_DELIVERY_FEE = 350;

/** Empty cart state */
export const EMPTY_CART: Cart = {
    items: [],
    item_count: 0,
    subtotal: 0,
    delivery_fee: DEFAULT_DELIVERY_FEE,
    discount_amount: 0,
    total: DEFAULT_DELIVERY_FEE,
    promo_code: undefined,
};
