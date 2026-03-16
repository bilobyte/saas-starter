import React from "react";
import { View, Text, TouchableOpacity, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Spacing, Colors, Shadows } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { ContainerView } from "@/components/layout/container";
import { Category } from "@/modules/catalog/types";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CATEGORY_CARD_WIDTH = (SCREEN_WIDTH - Spacing["2xl"] * 2 - Spacing.md) / 2;

interface CategoryGridProps {
    categories: Category[];
}

export function CategoryGrid({ categories }: CategoryGridProps) {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    // Category icons mapping
    const categoryIcons: Record<string, string> = {
        burger: "🍔",
        pizza: "🍕",
        salat: "🥗",
        dessert: "🍰",
        getränke: "🥤",
        drinks: "🍹",
        breakfast: "🍳",
        pasta: "🍝",
        sushi: "🍱",
        default: "🍽️",
    };

    const getCategoryIcon = (name: string) => {
        const key = name.toLowerCase();
        for (const [keyword, icon] of Object.entries(categoryIcons)) {
            if (key.includes(keyword)) return icon;
        }
        return categoryIcons.default;
    };

    return (
        <Animated.View entering={FadeInDown.duration(600).delay(500)}>
            <ContainerView>
                <Text className="text-xl font-bold text-surface-900 dark:text-surface-50 mb-4">
                    Kategorien
                </Text>

                <View className="flex-row flex-wrap" style={{ gap: Spacing.md }}>
                    {categories.map((category, index) => (
                        <Animated.View
                            key={category.id}
                            entering={FadeInDown.duration(400).delay(500 + index * 50)}
                            style={{ width: CATEGORY_CARD_WIDTH }}
                        >
                            <TouchableOpacity
                                onPress={() => router.push(`/(stacks)/category/${category.id}`)}
                                activeOpacity={0.9}
                                className="bg-white dark:bg-surface-800 rounded-2xl p-4 items-center"
                                style={Shadows.md}
                            >
                                <View className="w-16 h-16 bg-primary-50 dark:bg-primary-900/30 rounded-2xl items-center justify-center mb-3">
                                    <Text className="text-3xl">{getCategoryIcon(category.name)}</Text>
                                </View>
                                <Text
                                    className="text-surface-900 dark:text-surface-50 font-semibold text-center"
                                    numberOfLines={1}
                                >
                                    {category.name}
                                </Text>
                                <Text className="text-surface-400 text-sm mt-1">
                                    {category.items?.length || 0} Artikel
                                </Text>
                            </TouchableOpacity>
                        </Animated.View>
                    ))}
                </View>
            </ContainerView>
        </Animated.View>
    );
}
