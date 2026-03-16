import React, { useMemo } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Image,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";

import { useCategory, useProducts } from "@/modules/catalog";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors, palette, Shadows } from "@/constants/theme";
import { Product } from "@/modules/catalog/types";

export default function CategoryDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    const { data: category, isLoading: isCategoryLoading } = useCategory(id);
    const { data: items, isLoading: isItemsLoading } = useProducts({
        category_id: id,
    });

    const isLoading = isCategoryLoading || isItemsLoading;

    if (isLoading) {
        return (
            <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950">
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color={palette.primary[500]} />
                </View>
            </SafeAreaView>
        );
    }

    if (!category) {
        return (
            <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950">
                <View className="flex-1 items-center justify-center px-8">
                    <Ionicons name="alert-circle-outline" size={64} color={palette.error} />
                    <Text className="text-xl font-bold text-surface-900 dark:text-surface-50 mt-4 text-center">
                        Kategorie nicht gefunden
                    </Text>
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="mt-6 bg-primary-500 rounded-xl px-6 py-3"
                    >
                        <Text className="text-white font-semibold">Zurück</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // Determine header background/icons based on category
    // This could also be part of the category data model
    const getCategoryGradient = () => {
        // Fallback or specific logic
        return [palette.primary[500], palette.primary[700]] as const;
    };

    return (
        <View className="flex-1 bg-surface-50 dark:bg-surface-950">
            <Stack.Screen options={{ headerShown: false }} />

            {/* Custom Header with Gradient */}
            <Animated.View entering={FadeIn.duration(500)}>
                <LinearGradient
                    colors={getCategoryGradient()}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    className="pt-12 pb-6 px-4 rounded-b-3xl shadow-lg"
                    style={{ paddingTop: 60 }} // Extra padding for status bar
                >
                    <View className="flex-row items-center justify-between mb-4">
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="w-10 h-10 bg-white/20 rounded-full items-center justify-center"
                            activeOpacity={0.8}
                        >
                            <Ionicons name="arrow-back" size={24} color="#fff" />
                        </TouchableOpacity>

                        <View className="flex-row items-center bg-white/20 rounded-full px-4 py-2">
                            <Text className="text-white font-semibold mr-1">
                                {items?.length || 0} Artikel
                            </Text>
                        </View>
                    </View>

                    <View className="flex-row items-center">
                        <View className="w-16 h-16 bg-white/20 rounded-2xl items-center justify-center mr-4 backdrop-blur-md">
                            <Text className="text-4xl">{"🍽️"}</Text>
                        </View>
                        <View className="flex-1">
                            <Text className="text-3xl font-bold text-white mb-1">
                                {category.name}
                            </Text>
                            <Text className="text-white/80 text-sm" numberOfLines={2}>
                                {/* {category. || "Leckere Gerichte aus dieser Kategorie"} */}
                                Todo: add description to category if needed
                            </Text>
                        </View>
                    </View>
                </LinearGradient>
            </Animated.View>

            {/* Content Items */}
            <ScrollView
                className="flex-1 px-4 pt-6"
                contentContainerStyle={{ paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
            >
                {items?.map((item, index) => (
                    <MenuItemCard
                        key={item.id}
                        item={item}
                        index={index}
                        onPress={() => router.push(`/(stacks)/item/${item.id}`)}
                    />
                ))}

                {(!items || items.length === 0) && (
                    <View className="items-center justify-center py-20">
                        <Ionicons name="restaurant-outline" size={48} color={colors.textMuted} />
                        <Text className="text-surface-500 dark:text-surface-400 mt-4 text-center">
                            Keine Artikel in dieser Kategorie verfügbar.
                        </Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

// ============================================================
// MENU ITEM CARD COMPONENT
// ============================================================

interface MenuItemCardProps {
    item: Product;
    index: number;
    onPress: () => void;
}

function MenuItemCard({ item, index, onPress }: MenuItemCardProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    const price = item.price_amount ?? 0

    return (
        <Animated.View
            entering={FadeInDown.duration(400).delay(index * 50)}
            className="mb-4"
        >
            <TouchableOpacity
                onPress={onPress}
                activeOpacity={0.95}
                className="bg-white dark:bg-surface-800 rounded-2xl p-3 flex-row shadow-sm"
                style={Shadows.sm}
            >
                <Image
                    source={{ uri: item.image_url || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200" }}
                    className="w-24 h-24 rounded-xl bg-surface-100 dark:bg-surface-700"
                    resizeMode="cover"
                />

                <View className="flex-1 ml-4 justify-between py-1">
                    <View>
                        <View className="flex-row justify-between items-start">
                            <Text
                                className="text-lg font-bold text-surface-900 dark:text-surface-50 flex-1 mr-2"
                                numberOfLines={1}
                            >
                                {item.name}
                            </Text>
                            {/* {item.rating && (
                                <View className="flex-row items-center bg-surface-100 dark:bg-surface-700 px-1.5 py-0.5 rounded-md">
                                    <Ionicons name="star" size={10} color="#F59E0B" />
                                    <Text className="text-xs font-semibold ml-1 text-surface-900 dark:text-surface-50">
                                        {item.rating}
                                    </Text>
                                </View>
                            )} */}
                            todo: ratings
                        </View>

                        <Text
                            className="text-surface-500 dark:text-surface-400 text-sm mt-1"
                            numberOfLines={2}
                        >
                            {item.description}
                        </Text>
                    </View>

                    <View className="flex-row items-center justify-between mt-2">
                        <Text className="text-primary-500 font-bold text-lg">
                            €{price}
                        </Text>

                        <View className="w-8 h-8 rounded-full bg-primary-50 dark:bg-primary-900/20 items-center justify-center">
                            <Ionicons name="add" size={20} color={palette.primary[500]} />
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}
