/**
 * Favorites Module Types
 */

export interface FavoritesContextValue {
    /** Array of favorited menu item IDs */
    favorites: string[];
    /** Check if an item is favorited */
    isFavorite: (itemId: string) => boolean;
    /** Add an item to favorites */
    addFavorite: (itemId: string) => void;
    /** Remove an item from favorites */
    removeFavorite: (itemId: string) => void;
    /** Toggle favorite status */
    toggleFavorite: (itemId: string) => void;
    /** Whether favorites are loading from storage */
    isLoading: boolean;
}
