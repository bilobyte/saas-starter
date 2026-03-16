import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";

import { useOrder, useOrderHistory, ORDER_STATUSES, OrderStatus } from "@/modules/orders";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors, palette, Shadows } from "@/constants/theme";

export default function OrderTrackingScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    const orderQuery = useOrder(id);
    const historyQuery = useOrderHistory(id);
    const liveOrder = orderQuery.data;

    const formatPrice = (cents: number) =>
        (cents / 100).toFixed(2).replace(".", ",");

    if (!liveOrder) {
        if (orderQuery.isLoading) {
            return (
                <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950 items-center justify-center">
                    <Stack.Screen options={{ headerShown: false }} />
                    <Text className="text-surface-500 dark:text-surface-400">Bestellung wird geladen...</Text>
                </SafeAreaView>
            );
        }

        const loadError = orderQuery.error ? "Bestellung konnte nicht geladen werden." : "Bestellung nicht gefunden";
        return (
            <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950 items-center justify-center">
                <Stack.Screen options={{ headerShown: false }} />
                <Ionicons name="receipt-outline" size={64} color={colors.textMuted} />
                <Text className="text-xl font-bold text-surface-900 dark:text-surface-50 mt-4">
                    {loadError}
                </Text>
                <View className="flex-row mt-4">
                    <TouchableOpacity onPress={() => orderQuery.refetch()} className="mr-4">
                        <Text className="text-primary-500 font-semibold">Erneut versuchen</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Text className="text-surface-500 dark:text-surface-400 font-semibold">Zurück</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    const currentStatus = liveOrder.status;
    const statusInfo = ORDER_STATUSES[currentStatus] || ORDER_STATUSES.pending;

    // Progress bar calculation
    const getProgress = (status: OrderStatus): number => {
        switch (status) {
            case "pending": return 0.1;
            case "confirmed": return 0.25;
            case "preparing": return 0.5;
            case "ready": return 0.75;
            case "on_the_way": return 0.9;
            case "delivered": return 1;
            case "cancelled": return 0;
            default: return 0;
        }
    };

    const progress = getProgress(currentStatus);

    return (
        <View className="flex-1 bg-surface-50 dark:bg-surface-950">
            <Stack.Screen options={{ headerShown: false }} />

            {/* Map Placeholder (Full background) */}
            <View className="absolute top-0 left-0 right-0 h-1/2 bg-surface-200 dark:bg-surface-800">
                <Image
                    source={{ uri: "https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&q=80" }}
                    className="w-full h-full opacity-60"
                    resizeMode="cover"
                />
                <LinearGradient
                    colors={["transparent", colorScheme === "dark" ? "#0a0a0a" : "#F9FAFB"]}
                    className="absolute bottom-0 left-0 right-0 h-24"
                />

                {/* Back Button */}
                <SafeAreaView edges={["top"]} className="absolute top-0 left-0">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 bg-white/80 dark:bg-black/50 rounded-full items-center justify-center ml-4 mt-2"
                    >
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                </SafeAreaView>
            </View>

            {/* Bottom Sheet Content */}
            <View className="flex-1 justify-end">
                <Animated.View
                    entering={FadeInDown.duration(600)}
                    className="bg-surface-50 dark:bg-surface-950 rounded-t-3xl shadow-2xl px-6 pt-8 pb-10"
                    style={[Shadows.xl, { height: '60%', minHeight: 400 }]}
                >
                    {/* Handle bar */}
                    <View className="absolute top-3 left-1/2 -ml-6 w-12 h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full" />

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Status Header */}
                        <View className="flex-row items-center justify-between mb-6">
                            <View>
                                <Text className="text-surface-500 dark:text-surface-400 text-sm mb-1">
                                    {currentStatus === "delivered" ? "Geliefert um" : "Letzte Aktualisierung"}
                                </Text>
                                <Text className="text-3xl font-bold text-surface-900 dark:text-surface-50">
                                    {new Date(liveOrder.updated_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </Text>
                            </View>
                            <View
                                className="w-14 h-14 rounded-full items-center justify-center"
                                style={{ backgroundColor: `${statusInfo.color}20` }}
                            >
                                <Ionicons
                                    name={statusInfo.icon as keyof typeof Ionicons.glyphMap}
                                    size={28}
                                    color={statusInfo.color}
                                />
                            </View>
                        </View>

                        {/* Progress Bar */}
                        <View className="mb-2">
                            <View className="h-2 bg-surface-200 dark:bg-surface-800 rounded-full overflow-hidden">
                                <Animated.View
                                    className="h-full rounded-full"
                                    style={{
                                        width: `${progress * 100}%`,
                                        backgroundColor: statusInfo.color
                                    }}
                                />
                            </View>
                        </View>

                        <Text className="text-surface-900 dark:text-surface-50 font-bold text-lg mb-1 text-center">
                            {statusInfo.label}
                        </Text>
                        <Text className="text-surface-500 dark:text-surface-400 text-center mb-8">
                            {statusInfo.description}
                        </Text>

                        {/* Order Details Preview */}
                        <View
                            className="bg-white dark:bg-surface-800 p-4 rounded-xl mb-6"
                            style={Shadows.sm}
                        >
                            <View className="flex-row justify-between items-center mb-3 pb-3 border-b border-surface-100 dark:border-surface-700">
                                <Text className="font-bold text-surface-900 dark:text-surface-50">
                                    Deine Bestellung
                                </Text>
                                <Text className="text-surface-500 dark:text-surface-400">
                                    {liveOrder.order_number || liveOrder.id.substring(0, 8)}
                                </Text>
                            </View>

                            {(liveOrder.items ?? []).slice(0, 3).map((item, idx) => (
                                <View key={idx} className="flex-row justify-between mb-1">
                                    <Text className="text-surface-600 dark:text-surface-300">
                                        {item.quantity}x {item.product_title}
                                    </Text>
                                    <Text className="text-surface-500 dark:text-surface-400">
                                        €{formatPrice(item.total_price)}
                                    </Text>
                                </View>
                            ))}

                            {(liveOrder.items?.length ?? 0) > 3 && (
                                <Text className="text-surface-400 text-sm mt-2">
                                    + {(liveOrder.items?.length ?? 0) - 3} weitere Artikel
                                </Text>
                            )}

                            <View className="flex-row justify-between mt-3 pt-3 border-t border-surface-100 dark:border-surface-700">
                                <Text className="font-bold text-surface-900 dark:text-surface-50">
                                    Gesamt
                                </Text>
                                <Text className="font-bold text-primary-500">
                                    €{formatPrice(liveOrder.total)}
                                </Text>
                            </View>
                        </View>

                        {/* Delivery Address (if delivery) */}
                        {liveOrder.order_type === "delivery" && liveOrder.delivery_address && (
                            <View
                                className="bg-white dark:bg-surface-800 p-4 rounded-xl mb-6 flex-row items-start"
                                style={Shadows.sm}
                            >
                                <View className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full items-center justify-center mr-3">
                                    <Ionicons name="location" size={20} color={palette.primary[500]} />
                                </View>
                                <View className="flex-1">
                                    <Text className="font-semibold text-surface-900 dark:text-surface-50 mb-1">
                                        Lieferadresse
                                    </Text>
                                    <Text className="text-surface-600 dark:text-surface-400">
                                        {liveOrder.delivery_address.street}
                                    </Text>
                                    <Text className="text-surface-600 dark:text-surface-400">
                                        {liveOrder.delivery_address.postal_code} {liveOrder.delivery_address.city}
                                    </Text>
                                </View>
                            </View>
                        )}

                        <View className="bg-white dark:bg-surface-800 p-4 rounded-xl mb-6" style={Shadows.sm}>
                            <View className="flex-row items-center justify-between mb-2">
                                <Text className="font-semibold text-surface-900 dark:text-surface-50">
                                    Statusverlauf
                                </Text>
                                {historyQuery.isFetching && (
                                    <Text className="text-xs text-surface-500 dark:text-surface-400">
                                        Aktualisiere...
                                    </Text>
                                )}
                            </View>
                            {historyQuery.isError && (
                                <View className="flex-row items-center justify-between">
                                    <Text className="text-red-600 dark:text-red-300 flex-1 mr-3">
                                        Verlauf konnte nicht geladen werden.
                                    </Text>
                                    <TouchableOpacity onPress={() => historyQuery.refetch()}>
                                        <Text className="text-primary-500 font-semibold">Retry</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                            {!historyQuery.isError && (historyQuery.data ?? []).slice(0, 4).map((entry) => (
                                <View key={entry.id} className="flex-row items-center justify-between py-1.5">
                                    <Text className="text-surface-700 dark:text-surface-300">
                                        {ORDER_STATUSES[entry.to_status]?.label ?? entry.to_status}
                                    </Text>
                                    <Text className="text-surface-500 dark:text-surface-400 text-sm">
                                        {new Date(entry.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                    </Text>
                                </View>
                            ))}
                        </View>

                        {/* Support Button */}
                        <TouchableOpacity
                            className="flex-row items-center justify-center py-4 border border-surface-200 dark:border-surface-700 rounded-xl"
                            activeOpacity={0.8}
                        >
                            <Ionicons name="call-outline" size={20} color={colors.text} />
                            <Text className="ml-2 font-semibold text-surface-900 dark:text-surface-50">
                                Support kontaktieren
                            </Text>
                        </TouchableOpacity>
                    </ScrollView>
                </Animated.View>
            </View>
        </View>
    );
}
