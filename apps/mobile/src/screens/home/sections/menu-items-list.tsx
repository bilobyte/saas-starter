import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Spacing, Colors, Shadows } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { ContainerView } from "@/components/layout/container";
import { Product } from "@/modules/catalog/types";

interface MenuItemsListProps {
    items: Product[];
    title: string;
}


export function MenuItemsList({ items, title }: MenuItemsListProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    if (items.length === 0) return null;

    return (
        <Animated.View entering={FadeInDown.duration(600).delay(600)}>
            <ContainerView className="py-6">
                <Text className="text-xl font-bold text-surface-900 dark:text-surface-50 mb-4">
                    {title}
                </Text>

                <View style={{ gap: Spacing.md }}>
                    {items.map((item, index) => (
                        <MenuItemRow key={item.id} item={item} index={index} />
                    ))}
                </View>
            </ContainerView>
        </Animated.View>
    );
}

interface MenuItemRowProps {
    item: Product;
    index: number;
}

function MenuItemRow({ item, index }: MenuItemRowProps) {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];
    const price = item.price_amount ?? 0

    return (
        <Animated.View entering={FadeInDown.duration(400).delay(600 + index * 50)}>
            <TouchableOpacity
                onPress={() => router.push(`/(stacks)/item/${item.id}`)}
                activeOpacity={0.95}
                className="flex-row bg-white dark:bg-surface-800 rounded-2xl p-3 items-center"
                style={Shadows.sm}
            >
                {/* Image */}
                <Image
                    source={{
                        uri: item.image_url || `https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200`,
                    }}
                    className="w-20 h-20 rounded-xl"
                    resizeMode="cover"
                />

                {/* Content */}
                <View className="flex-1 ml-3">
                    <Text
                        className="text-surface-900 dark:text-surface-50 font-semibold text-base"
                        numberOfLines={1}
                    >
                        {item.name}
                    </Text>
                    <Text
                        className="text-surface-400 text-sm mt-0.5 mb-2"
                        numberOfLines={1}
                    >
                        {item.description || "Köstlich zubereitet"}
                    </Text>
                    <Text className="text-primary-500 font-bold">€{price}</Text>
                </View>

                {/* Add button */}
                <TouchableOpacity
                    className="w-9 h-9 bg-primary-100 dark:bg-primary-900/30 rounded-full items-center justify-center"
                    activeOpacity={0.8}
                >
                    <Ionicons name="add" size={22} color={colors.primary} />
                </TouchableOpacity>
            </TouchableOpacity>
        </Animated.View>
    );
}
