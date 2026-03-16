import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Image,
    TextInput,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, Stack } from "expo-router";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";

import { useSearch } from "@/modules/catalog";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors, palette, Shadows } from "@/constants/theme";
import { Product } from "@/modules/catalog/types";

export default function SearchScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    const [query, setQuery] = useState("");
    const [debouncedQuery, setDebouncedQuery] = useState("");

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(query);
        }, 500);

        return () => clearTimeout(timer);
    }, [query]);

    const { data: results, isLoading } = useSearch(debouncedQuery);

    return (
        <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950" edges={["top"]}>
            <Stack.Screen options={{ headerShown: false }} />

            {/* Header / Search Bar */}
            <View className="px-5 py-4 flex-row items-center">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="mr-3"
                    activeOpacity={0.7}
                >
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>

                <View
                    className="flex-1 flex-row items-center bg-white dark:bg-surface-800 rounded-2xl px-4 py-3"
                    style={Shadows.sm}
                >
                    <Ionicons name="search" size={20} color={colors.textMuted} />
                    <TextInput
                        value={query}
                        onChangeText={setQuery}
                        placeholder="Suchen nach Gerichten..."
                        placeholderTextColor={colors.textMuted}
                        className="flex-1 ml-3 text-base text-surface-900 dark:text-surface-50"
                        autoFocus
                    />
                    {query.length > 0 && (
                        <TouchableOpacity onPress={() => setQuery("")}>
                            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Content */}
            <ScrollView
                className="flex-1 px-5"
                contentContainerStyle={{ paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {/* Initial State / Recent Searches */}
                {query.length === 0 && (
                    <Animated.View entering={FadeIn.duration(500)} className="mt-4">
                        <Text className="text-lg font-bold text-surface-900 dark:text-surface-50 mb-4">
                            Beliebte Suchanfragen
                        </Text>
                        <View className="flex-row flex-wrap gap-2">
                            {["Burger", "Pizza", "Salat", "Veggie", "Dessert"].map((term) => (
                                <TouchableOpacity
                                    key={term}
                                    onPress={() => setQuery(term)}
                                    className="bg-surface-100 dark:bg-surface-800 px-4 py-2 rounded-full"
                                >
                                    <Text className="text-surface-600 dark:text-surface-300">
                                        {term}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </Animated.View>
                )}

                {/* Loading State */}
                {isLoading && (
                    <View className="mt-12 items-center">
                        <ActivityIndicator size="large" color={palette.primary[500]} />
                        <Text className="text-surface-500 dark:text-surface-400 mt-4">
                            Suche läuft...
                        </Text>
                    </View>
                )}

                {/* Results */}
                {results && results.length > 0 && (
                    <Animated.View entering={FadeInDown.duration(500)} className="mt-2">
                        <Text className="text-surface-500 dark:text-surface-400 mb-4">
                            {results.length} Ergebnisse gefunden
                        </Text>
                        {results.map((item, index) => (
                            <MenuItemRow
                                key={item.id}
                                item={item}
                                index={index}
                                onPress={() => router.push(`/(stacks)/item/${item.id}`)}
                            />
                        ))}
                    </Animated.View>
                )}

                {/* No Results */}
                {!isLoading && debouncedQuery.length >= 2 && results && results.length === 0 && (
                    <View className="mt-12 items-center">
                        <Ionicons name="search-outline" size={64} color={colors.textMuted} />
                        <Text className="text-xl font-bold text-surface-900 dark:text-surface-50 mt-4">
                            Keine Ergebnisse gefunden
                        </Text>
                        <Text className="text-surface-500 dark:text-surface-400 mt-2 text-center">
                            Versuche es mit einem anderen Suchbegriff oder durchstöbere unsere Kategorien.
                        </Text>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

// ============================================================
// MENU ITEM ROW
// ============================================================

interface MenuItemRowProps {
    item: Product;
    index: number;
    onPress: () => void;
}

function MenuItemRow({ item, index, onPress }: MenuItemRowProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];
    const price = ((item.price_amount ?? 0) / 100).toFixed(2).replace(".", ",");

    return (
        <Animated.View entering={FadeInDown.duration(400).delay(index * 50)} className="mb-3">
            <TouchableOpacity
                onPress={onPress}
                activeOpacity={0.95}
                className="flex-row bg-white dark:bg-surface-800 rounded-2xl p-3 items-center shadow-sm"
                style={Shadows.sm}
            >
                <Image
                    source={{
                        uri: item.image_url || `https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200`,
                    }}
                    className="w-16 h-16 rounded-xl bg-surface-100 dark:bg-surface-700"
                    resizeMode="cover"
                />

                <View className="flex-1 ml-3 h-16 justify-between py-0.5">
                    <View>
                        <Text
                            className="text-surface-900 dark:text-surface-50 font-bold text-base"
                            numberOfLines={1}
                        >
                            {item.name}
                        </Text>
                        <Text
                            className="text-surface-500 dark:text-surface-400 text-xs"
                            numberOfLines={1}
                        >
                            {item.description}
                        </Text>
                    </View>

                    <View className="flex-row items-center justify-between">
                        <Text className="text-primary-500 font-bold text-sm">
                            €{price}
                        </Text>
                        <View
                            className="w-6 h-6 rounded-full bg-primary-50 dark:bg-primary-900/20 items-center justify-center"
                        >
                            <Ionicons name="chevron-forward" size={14} color={palette.primary[500]} />
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}
