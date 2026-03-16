import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { ProductVariant } from '@/modules/catalog/types';

interface VariantSelectorProps {
    variants: ProductVariant[];
    selectedVariant?: ProductVariant;
    onSelect: (variant: ProductVariant) => void;
    formatPrice: (cents: number) => string;
}

export function VariantSelector({
    variants,
    selectedVariant,
    onSelect,
    formatPrice,
}: VariantSelectorProps) {
    const availableVariants = variants.filter(v => v.is_available);

    if (availableVariants.length === 0) return null;

    return (
        <Animated.View
            entering={FadeInUp.duration(400).delay(150)}
            className="mb-6"
        >
            <View className="flex-row items-center justify-between mb-4">
                <Text className="text-lg font-bold text-surface-900 dark:text-surface-50">
                    Größe wählen
                </Text>
                <Text className="text-sm text-surface-500 dark:text-surface-400">
                    {availableVariants.length} verfügbar
                </Text>
            </View>

            <View className="flex-row flex-wrap gap-3">
                {availableVariants.map(variant => {
                    const isSelected = selectedVariant?.id === variant.id;
                    return (
                        <TouchableOpacity
                            key={variant.id}
                            onPress={() => onSelect(variant)}
                            className={`flex-1 min-w-[100px] p-4 rounded-2xl border-2 ${isSelected
                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/50'
                                    : 'border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800'
                                }`}
                            activeOpacity={0.7}
                        >
                            <View className="items-center">
                                {/* Radio indicator */}
                                <View
                                    className={`w-5 h-5 rounded-full border-2 items-center justify-center mb-2 ${isSelected
                                            ? 'border-primary-500 bg-primary-500'
                                            : 'border-surface-300 dark:border-surface-600'
                                        }`}
                                >
                                    {isSelected && (
                                        <View className="w-2 h-2 rounded-full bg-white" />
                                    )}
                                </View>

                                <Text className={`font-semibold text-center ${isSelected
                                        ? 'text-primary-700 dark:text-primary-300'
                                        : 'text-surface-900 dark:text-surface-50'
                                    }`}>
                                    {variant.name}
                                </Text>

                                <Text className={`text-lg font-bold mt-1 ${isSelected
                                        ? 'text-primary-600 dark:text-primary-400'
                                        : 'text-surface-700 dark:text-surface-300'
                                    }`}>
                                    €{formatPrice(variant.price_amount || 0)}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </Animated.View>
    );
}
