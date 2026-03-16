import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Image, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";
import { Product } from "@/modules/catalog/types";
import { Spacing, Colors, Shadows } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { EmptyState } from "../empty-state";
import { formatPrice } from "@/lib/utils/money";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH * 0.75;

interface FeaturedCarouselProps {
    items: Product[];
}

export function FeaturedCarousel({ items }: FeaturedCarouselProps) {
    return (
        <Animated.View entering={FadeInDown.duration(600).delay(400)}>
            {items.length > 0 &&
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    decelerationRate="fast"
                    snapToInterval={CARD_WIDTH + Spacing.md}
                    className="px-5"
                >
                    {items.slice(0, 6).map((item, index) => (
                        <FeaturedItemCard key={item.id} item={item} index={index} />
                    ))}
                </ScrollView>
                || <EmptyState />
            }
        </Animated.View >
    );
}

interface FeaturedItemCardProps {
    item: Product;
    index: number;
}

function FeaturedItemCard({ item, index }: FeaturedItemCardProps) {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    const price = formatPrice(item.price_amount!) // todo

    return (
        <Animated.View
            entering={FadeInRight.duration(500).delay(index * 100)}
            style={{ width: CARD_WIDTH, marginRight: Spacing.md }}
        >
            <TouchableOpacity
                onPress={() => router.push(`/(stacks)/item/${item.id}`)}
                activeOpacity={1}
                className="bg-white dark:bg-surface-800 rounded-3xl overflow-hidden shadow-lg"
            >
                {/* Image */}
                <View className="relative">
                    <Image
                        source={{
                            uri: item.image_url || `https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400`,
                        }}
                        className="w-full h-48"
                        resizeMode="cover"
                    />
                    {/* Gradient overlay */}
                    <LinearGradient
                        colors={["transparent", "rgba(0,0,0,0.3)"]}
                        className="absolute inset-0"
                    />
                    {/* Favorite button */}
                    <TouchableOpacity
                        className="absolute top-3 right-3 w-10 h-10 bg-white/90 dark:bg-surface-800/90 rounded-full items-center justify-center"
                        activeOpacity={0.8}
                    >
                        <Ionicons name="heart-outline" size={22} color={colors.primary} />
                    </TouchableOpacity>
                    {/* Rating badge */}
                    <View className="absolute bottom-3 left-3 flex-row items-center bg-white/90 dark:bg-surface-800/90 rounded-full px-3 py-1.5">
                        <Ionicons name="star" size={14} color="#F59E0B" />
                        <Text className="text-surface-900 dark:text-surface-50 font-semibold text-sm ml-1">
                            4.8
                        </Text>
                    </View>
                </View>

                {/* Content */}
                <View className="p-4">
                    <Text
                        className="text-surface-900 dark:text-surface-50 font-bold text-lg mb-1"
                        numberOfLines={1}
                    >
                        {item.name}
                    </Text>
                    <Text
                        className="text-surface-500 dark:text-surface-400 text-sm mb-3"
                        numberOfLines={2}
                    >
                        {item.description || "Leckere Auswahl aus unserer Küche"}
                    </Text>

                    <View className="flex-row items-center justify-between">
                        <Text className="text-primary-500 font-bold text-xl">
                            {price}
                        </Text>
                        <TouchableOpacity
                            className="bg-primary-500 w-10 h-10 rounded-full items-center justify-center"
                            activeOpacity={0.8}
                        >
                            <Ionicons name="add" size={24} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}
