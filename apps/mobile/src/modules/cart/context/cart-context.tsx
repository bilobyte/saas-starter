/**
 * Cart Context
 * Manages cart state with persistence to AsyncStorage
 */

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { storage } from "@/lib/storage/storage";
import {
    Cart,
    CartItem,
    CartContextValue,
    AddToCartInput,
    SelectedModifier,
    EMPTY_CART
} from "../types";
import { calculateItemPrice, calculateCartTotals } from "../utils";

const CART_STORAGE_KEY = "cart_items";

// ============================================================
// CONTEXT
// ============================================================

const CartContext = createContext<CartContextValue | null>(null);

// ============================================================
// PROVIDER
// ============================================================

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [promoCode, setPromoCode] = useState<string | undefined>();

    // Load cart from storage on mount
    useEffect(() => {
        const loadCart = async () => {
            try {
                const storedItems = await storage.getItem<CartItem[]>(CART_STORAGE_KEY);
                if (storedItems) {
                    setItems(storedItems);
                }
            } catch (error) {
                console.error("Failed to load cart:", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadCart();
    }, []);

    // Persist cart to storage on change
    useEffect(() => {
        if (!isLoading) {
            storage.setItem(CART_STORAGE_KEY, items);
        }
    }, [items, isLoading]);

    // Calculate cart totals
    const cart: Cart = useMemo(() => {
        const totals = calculateCartTotals(items, promoCode);
        return {
            items,
            ...totals,
            promo_code: promoCode,
        };
    }, [items, promoCode]);

    // Add item to cart
    const addItem = useCallback((input: AddToCartInput) => {
        const unitPrice = calculateItemPrice(
            input.product,
            input.variant,
            input.selected_modifiers || []
        );

        const newItem: CartItem = {
            id: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            product: input.product,
            variant: input.variant,
            selected_modifiers: input.selected_modifiers || [],
            quantity: input.quantity,
            special_instructions: input.special_instructions,
            unit_price: unitPrice,
            total_price: unitPrice * input.quantity,
            added_at: new Date().toISOString(),
        };

        setItems(prev => [...prev, newItem]);
    }, []);

    // Update item quantity
    const updateItemQuantity = useCallback((cartItemId: string, quantity: number) => {
        if (quantity <= 0) {
            // Remove item if quantity is 0 or less
            setItems(prev => prev.filter(item => item.id !== cartItemId));
            return;
        }

        setItems(prev =>
            prev.map(item =>
                item.id === cartItemId
                    ? {
                        ...item,
                        quantity,
                        total_price: item.unit_price * quantity,
                    }
                    : item
            )
        );
    }, []);

    // Remove item from cart
    const removeItem = useCallback((cartItemId: string) => {
        setItems(prev => prev.filter(item => item.id !== cartItemId));
    }, []);

    // Update item modifiers
    const updateItemModifiers = useCallback((cartItemId: string, modifiers: SelectedModifier[]) => {
        setItems(prev =>
            prev.map(item => {
                if (item.id !== cartItemId) return item;

                const newUnitPrice = calculateItemPrice(
                    item.product,
                    item.variant,
                    modifiers
                );

                return {
                    ...item,
                    selected_modifiers: modifiers,
                    unit_price: newUnitPrice,
                    total_price: newUnitPrice * item.quantity,
                };
            })
        );
    }, []);

    // Update special instructions
    const updateSpecialInstructions = useCallback((cartItemId: string, instructions: string) => {
        setItems(prev =>
            prev.map(item =>
                item.id === cartItemId
                    ? { ...item, special_instructions: instructions }
                    : item
            )
        );
    }, []);

    // Clear cart
    const clearCart = useCallback(() => {
        setItems([]);
        setPromoCode(undefined);
    }, []);

    // Apply promo code (mock implementation)
    const applyPromoCode = useCallback(async (code: string): Promise<boolean> => {
        // Mock: accept codes starting with these prefixes
        const validPrefixes = ["SAVE", "DISCOUNT", "SPECIAL", "WELCOME", "GRATIS"];
        const isValid = validPrefixes.some(prefix =>
            code.toUpperCase().startsWith(prefix)
        );

        if (isValid) {
            setPromoCode(code.toUpperCase());
            return true;
        }
        return false;
    }, []);

    // Remove promo code
    const removePromoCode = useCallback(() => {
        setPromoCode(undefined);
    }, []);

    const value: CartContextValue = {
        cart,
        isLoading,
        addItem,
        updateItemQuantity,
        removeItem,
        updateItemModifiers,
        updateSpecialInstructions,
        clearCart,
        applyPromoCode,
        removePromoCode,
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// ============================================================
// HOOK
// ============================================================

export function useCart(): CartContextValue {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error("useCart must be used within a CartProvider");
    }
    return context;
}
