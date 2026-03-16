/**
 * Favorites Context
 * Manages favorite items with persistence to AsyncStorage
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { storage } from "@/lib/storage/storage";
import { FavoritesContextValue } from "../types";

const FAVORITES_STORAGE_KEY = "favorite_items";

// ============================================================
// CONTEXT
// ============================================================

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

// ============================================================
// PROVIDER
// ============================================================

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
    const [favorites, setFavorites] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load favorites from storage on mount
    useEffect(() => {
        const loadFavorites = async () => {
            try {
                const storedFavorites = await storage.getItem<string[]>(FAVORITES_STORAGE_KEY);
                if (storedFavorites) {
                    setFavorites(storedFavorites);
                }
            } catch (error) {
                console.error("Failed to load favorites:", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadFavorites();
    }, []);

    // Persist favorites to storage on change
    useEffect(() => {
        if (!isLoading) {
            storage.setItem(FAVORITES_STORAGE_KEY, favorites);
        }
    }, [favorites, isLoading]);

    // Check if an item is favorited
    const isFavorite = useCallback((itemId: string): boolean => {
        return favorites.includes(itemId);
    }, [favorites]);

    // Add an item to favorites
    const addFavorite = useCallback((itemId: string) => {
        setFavorites(prev => {
            if (prev.includes(itemId)) return prev;
            return [...prev, itemId];
        });
    }, []);

    // Remove an item from favorites
    const removeFavorite = useCallback((itemId: string) => {
        setFavorites(prev => prev.filter(id => id !== itemId));
    }, []);

    // Toggle favorite status
    const toggleFavorite = useCallback((itemId: string) => {
        setFavorites(prev => {
            if (prev.includes(itemId)) {
                return prev.filter(id => id !== itemId);
            }
            return [...prev, itemId];
        });
    }, []);

    const value: FavoritesContextValue = {
        favorites,
        isFavorite,
        addFavorite,
        removeFavorite,
        toggleFavorite,
        isLoading,
    };

    return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

// ============================================================
// HOOK
// ============================================================

export function useFavorites(): FavoritesContextValue {
    const context = useContext(FavoritesContext);
    if (!context) {
        throw new Error("useFavorites must be used within a FavoritesProvider");
    }
    return context;
}
