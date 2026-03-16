/**
 * Cart Utility Functions
 */

import { Product, ProductVariant } from "@/modules/catalog/types";
import {
    SelectedModifier,
    CartItem,
    FREE_DELIVERY_THRESHOLD,
    DEFAULT_DELIVERY_FEE
} from "./types";

/**
 * Calculate the price for a single item with variant and modifiers
 * @returns Price in cents
 */
export function calculateItemPrice(
    product: Product,
    variant?: ProductVariant,
    modifiers: SelectedModifier[] = []
): number {
    // Base price: variant price or item price
    let price = variant?.price_amount ?? product.price_amount ?? 0;

    // Add modifier price adjustments
    for (const mod of modifiers) {
        if (mod.option.price_adjustment && mod.option.price_adjustment > 0) {
            price += mod.option.price_adjustment;
        }
    }

    return price;
}

/**
 * Calculate cart totals from items and promo code
 */
export function calculateCartTotals(
    items: CartItem[],
    promoCode?: string
): {
    item_count: number;
    subtotal: number;
    delivery_fee: number;
    discount_amount: number;
    total: number;
} {
    // Count total items (sum of quantities)
    const item_count = items.reduce((sum, item) => sum + item.quantity, 0);

    // Sum of all item prices
    const subtotal = items.reduce((sum, item) => sum + item.total_price, 0);

    // Free delivery over threshold
    const delivery_fee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DEFAULT_DELIVERY_FEE;

    // Mock discount: 10% off for valid promo codes
    const discount_amount = promoCode ? Math.floor(subtotal * 0.1) : 0;

    // Final total
    const total = Math.max(0, subtotal + delivery_fee - discount_amount);

    return { item_count, subtotal, delivery_fee, discount_amount, total };
}

/**
 * Format price from cents to display string
 * @param cents Price in cents
 * @returns Formatted price string (e.g., "12,50")
 */
export function formatPrice(cents: number): string {
    return (cents / 100).toFixed(2).replace(".", ",");
}
