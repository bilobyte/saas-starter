import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, palette } from '@/constants/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface AddToCartBarProps {
    quantity: number;
    totalPrice: number;
    onQuantityChange: (quantity: number) => void;
    onAddToCart: () => void;
    formatPrice: (cents: number) => string;
}

export function AddToCartBar({
    quantity,
    totalPrice,
    onQuantityChange,
    onAddToCart,
    formatPrice,
}: AddToCartBarProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const insets = useSafeAreaInsets();

    return (
        <Animated.View
            entering={FadeInDown.duration(400).delay(400)}
            className="absolute bottom-0 left-0 right-0"
            style={{ paddingBottom: insets.bottom + 8 }}
        >
            <BlurView
                intensity={80}
                tint={colorScheme === 'dark' ? 'dark' : 'light'}
                className="px-4 pt-4"
            >
                <View className="flex-row items-center gap-4">
                    {/* Quantity Selector */}
                    <View className="flex-row items-center bg-surface-200/80 dark:bg-surface-700/80 rounded-full">
                        <TouchableOpacity
                            onPress={() => onQuantityChange(Math.max(1, quantity - 1))}
                            className="w-11 h-11 items-center justify-center"
                            activeOpacity={0.6}
                        >
                            <Ionicons name="remove" size={20} color={colors.text} />
                        </TouchableOpacity>

                        <Text className="text-surface-900 dark:text-surface-50 font-bold text-lg w-8 text-center">
                            {quantity}
                        </Text>

                        <TouchableOpacity
                            onPress={() => onQuantityChange(quantity + 1)}
                            className="w-11 h-11 items-center justify-center"
                            activeOpacity={0.6}
                        >
                            <Ionicons name="add" size={20} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    {/* Add to Cart Button */}
                    <TouchableOpacity
                        onPress={onAddToCart}
                        className="flex-1"
                        activeOpacity={0.9}
                    >
                        <LinearGradient
                            colors={[palette.primary[500], palette.primary[600]]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            className="flex-row items-center justify-center py-4 rounded-full"
                        >
                            <Ionicons name="bag-add" size={20} color="#fff" />
                            <Text className="text-white font-bold text-base ml-2">
                                In den Warenkorb
                            </Text>
                            <Text className="text-white/80 font-bold text-base ml-2">
                                • €{formatPrice(totalPrice)}
                            </Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </BlurView>
        </Animated.View>
    );
}
