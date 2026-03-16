import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useProduct } from '@/modules/catalog';
import { useCart } from '@/modules/cart';
import { ItemDetailsContent } from '@/screens/item-details';
import { ItemDetailsLoading, ItemDetailsError } from '@/screens/item-details/loading-error-states';

export default function ItemDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { data: item, isLoading, error } = useProduct(id);
    const { addItem } = useCart();

    if (isLoading) {
        return <ItemDetailsLoading />;
    }

    if (error || !item) {
        return <ItemDetailsError onBack={() => router.back()} />;
    }

    return (
        <ItemDetailsContent
            item={item}
            onAddToCart={addItem}
            onBack={() => router.back()}
        />
    );
}
