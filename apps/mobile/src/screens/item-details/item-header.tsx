import React from 'react';
import { View, Text } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '@/modules/catalog/types';
import { palette } from '@/constants/theme';

interface ItemHeaderProps {
    item: Product;
    selectedVariantPrice?: number;
    formatPrice: (cents: number) => string;
}

export function ItemHeader({ item, selectedVariantPrice, formatPrice }: ItemHeaderProps) {
    const displayPrice = selectedVariantPrice ?? item.price_amount ?? 0;

    return (
        <Animated.View
            entering={FadeInUp.duration(400).delay(100)}
            className="mb-6"
        >
            {/* Name and Price Row */}
            <View className="flex-row items-start justify-between gap-4">
                <Text
                    className="flex-1 text-2xl font-bold text-surface-900 dark:text-surface-50"
                    numberOfLines={2}
                >
                    {item.name}
                </Text>
                <View className="bg-primary-500 px-4 py-2 rounded-xl">
                    <Text className="text-lg font-bold text-white">
                        €{formatPrice(displayPrice)}
                    </Text>
                </View>
            </View>

            {/* Rating - Mock for now */}
            <View className="flex-row items-center mt-3 gap-1">
                <Ionicons name="star" size={16} color={palette.warning} />
                <Text className="text-surface-800 dark:text-surface-200 font-semibold">
                    4.8
                </Text>
                <Text className="text-surface-500 dark:text-surface-400">
                    (128 Bewertungen)
                </Text>
                <Text className="text-surface-400 mx-2">•</Text>
                <Ionicons name="time-outline" size={14} color={palette.neutral[500]} />
                <Text className="text-surface-500 dark:text-surface-400">
                    15-20 min
                </Text>
            </View>

            {/* Description */}
            {item.description && (
                <Text className="text-surface-600 dark:text-surface-400 text-base leading-relaxed mt-4">
                    {item.description}
                </Text>
            )}

            {/* Tags */}
            {item.tags && item.tags.length > 0 && (
                <View className="flex-row flex-wrap gap-2 mt-4">
                    {item.tags.map(tag => (
                        <View
                            key={tag.id}
                            className="bg-surface-100 dark:bg-surface-800 px-3 py-1.5 rounded-full border border-surface-200 dark:border-surface-700"
                        >
                            <Text className="text-surface-700 dark:text-surface-300 text-sm font-medium">
                                {tag.name}
                            </Text>
                        </View>
                    ))}
                </View>
            )}

            {/* Divider */}
            <View className="h-px bg-surface-200 dark:bg-surface-800 mt-6" />
        </Animated.View>
    );
}
