import React from "react";
import { ScrollView, TouchableOpacity, Text } from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Spacing, Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Category } from "@/modules/catalog/types";

interface CategoryPillsProps {
    categories: Category[];
    selectedId: string | null;
    onSelect: (id: string | null) => void;
}

export function CategoryPills({ categories, selectedId, onSelect }: CategoryPillsProps) {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    const handleSelect = (id: string | null) => {
        // If selecting "All", just update state
        if (id === null) {
            onSelect(null);
            return;
        }

        // Otherwise navigate to category detail
        router.push(`/(stacks)/category/${id}`);
    };

    return (
        <Animated.View entering={FadeInDown.duration(600).delay(300)}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: Spacing.xl, gap: Spacing.sm }}
                className="mb-6"
            >
                {/* All button */}
                <TouchableOpacity
                    onPress={() => onSelect(null)}
                    className={`px-5 py-3 rounded-full ${selectedId === null
                        ? "bg-primary-500"
                        : "bg-surface-100 dark:bg-surface-800"
                        }`}
                    activeOpacity={0.7}
                >
                    <Text
                        className={`font-semibold ${selectedId === null
                            ? "text-white"
                            : "text-surface-700 dark:text-surface-300"
                            }`}
                    >
                        Alle
                    </Text>
                </TouchableOpacity>

                {categories.map((category) => (
                    <TouchableOpacity
                        key={category.id}
                        onPress={() => handleSelect(category.id)}
                        className={`px-5 py-3 rounded-full ${selectedId === category.id
                            ? "bg-primary-500"
                            : "bg-surface-100 dark:bg-surface-800"
                            }`}
                        activeOpacity={0.7}
                    >
                        <Text
                            className={`font-semibold ${selectedId === category.id
                                ? "text-white"
                                : "text-surface-700 dark:text-surface-300"
                                }`}
                        >
                            {category.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </Animated.View>
    );
}
