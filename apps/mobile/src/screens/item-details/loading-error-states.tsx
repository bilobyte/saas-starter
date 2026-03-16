import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { palette } from '@/constants/theme';
import { Button } from '@/components/ui/button';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';

export function ItemDetailsLoading() {
    return (
        <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950">
            <View className="flex-1 items-center justify-center px-8">
                {/* Skeleton shimmer effect */}
                <Animated.View
                    entering={FadeIn.duration(300)}
                    className="w-full"
                >
                    {/* Image skeleton */}
                    <View className="w-full h-48 bg-surface-200 dark:bg-surface-800 rounded-2xl mb-6" />

                    {/* Title skeleton */}
                    <View className="w-3/4 h-8 bg-surface-200 dark:bg-surface-800 rounded-lg mb-3" />

                    {/* Price skeleton */}
                    <View className="w-1/3 h-6 bg-surface-200 dark:bg-surface-800 rounded-lg mb-6" />

                    {/* Description skeletons */}
                    <View className="w-full h-4 bg-surface-200 dark:bg-surface-800 rounded mb-2" />
                    <View className="w-5/6 h-4 bg-surface-200 dark:bg-surface-800 rounded mb-2" />
                    <View className="w-3/4 h-4 bg-surface-200 dark:bg-surface-800 rounded" />
                </Animated.View>

                <ActivityIndicator
                    size="large"
                    color={palette.primary[500]}
                    className="mt-8"
                />
            </View>
        </SafeAreaView>
    );
}

interface ItemDetailsErrorProps {
    onBack: () => void;
}

export function ItemDetailsError({ onBack }: ItemDetailsErrorProps) {
    return (
        <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950">
            <View className="flex-1 items-center justify-center px-8">
                <Animated.View
                    entering={FadeInUp.duration(400)}
                    className="items-center"
                >
                    {/* Error Icon */}
                    <View className="w-24 h-24 rounded-full bg-red-100 dark:bg-red-900/20 items-center justify-center mb-6">
                        <Ionicons name="restaurant-outline" size={48} color={palette.error} />
                    </View>

                    <Text className="text-2xl font-bold text-surface-900 dark:text-surface-50 mb-2 text-center">
                        Artikel nicht verfügbar
                    </Text>

                    <Text className="text-surface-600 dark:text-surface-400 text-center mb-8 leading-relaxed">
                        Der gewünschte Artikel konnte leider nicht geladen werden. Bitte versuche es später erneut.
                    </Text>

                    <Button
                        variant="primary"
                        size="lg"
                        onPress={onBack}
                        icon={<Ionicons name="arrow-back" size={20} color="#fff" />}
                    >
                        Zurück zum Menü
                    </Button>
                </Animated.View>
            </View>
        </SafeAreaView>
    );
}
