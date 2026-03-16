import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors, palette, Shadows } from "@/constants/theme";
import { useAuth } from "@/modules/auth";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useOrders, ORDER_STATUSES } from "@/modules/orders";

export default function OrdersScreen() {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];
    const { isGuest } = useAuth();
    const router = useRouter();
    const { orders, activeOrder, isLoading, error, refreshOrders } = useOrders();

    const formatPrice = (cents: number) =>
        (cents / 100).toFixed(2).replace(".", ",");

    // Empty state
    if (orders.length === 0 && !isLoading && !error) {
        return (
            <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950" edges={["top"]}>
                <View className="flex-1 items-center justify-center px-8">
                    <Animated.View
                        entering={FadeInDown.duration(500)}
                        className="items-center"
                    >
                        <View className="w-24 h-24 bg-surface-200 dark:bg-surface-700 rounded-full items-center justify-center mb-6">
                            <Ionicons name="receipt-outline" size={48} color={colors.textSecondary} />
                        </View>
                        <Text className="text-2xl font-bold text-surface-900 dark:text-surface-50 text-center mb-2">
                            Noch keine Bestellungen
                        </Text>
                        <Text className="text-surface-500 dark:text-surface-400 text-center mb-8">
                            Ihre Bestellungen erscheinen hier
                        </Text>
                        <TouchableOpacity
                            onPress={() => router.push("/(tabs)/home")}
                            activeOpacity={0.9}
                        >
                            <LinearGradient
                                colors={[palette.primary[500], palette.primary[600]]}
                                className="rounded-2xl px-8 py-4 flex-row items-center"
                            >
                                <Ionicons name="restaurant-outline" size={20} color="#fff" />
                                <Text className="text-white font-bold text-lg ml-2">
                                    Menü entdecken
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950" edges={["top"]}>
            <ScrollView
                className="flex-1"
                contentContainerStyle={{ paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <Animated.View
                    entering={FadeInDown.duration(500).delay(100)}
                    className="px-5 pt-4 pb-6"
                >
                    <Text className="text-2xl font-bold text-surface-900 dark:text-surface-50">
                        Bestellungen
                    </Text>
                    <Text className="text-surface-500 dark:text-surface-400 mt-1">
                        {isGuest ? "Deine Bestellungen als Gast" : "Ihre letzten Bestellungen"}
                    </Text>
                </Animated.View>

                {isGuest && (
                    <Animated.View
                        entering={FadeInDown.duration(400).delay(120)}
                        className="px-5 mb-4"
                    >
                        <View className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-2xl p-4">
                            <Text className="text-primary-700 dark:text-primary-300 font-semibold mb-2">
                                Als Gast unterwegs
                            </Text>
                            <Text className="text-primary-700 dark:text-primary-300 mb-3">
                                Melde dich an, damit deine Bestellhistorie auf mehreren Geräten verfügbar ist.
                            </Text>
                            <TouchableOpacity
                                onPress={() => router.push("/(auth)/login")}
                                className="self-start bg-primary-600 rounded-lg px-4 py-2"
                                activeOpacity={0.9}
                            >
                                <Text className="text-white font-semibold">Jetzt anmelden</Text>
                            </TouchableOpacity>
                        </View>
                    </Animated.View>
                )}

                {error && (
                    <Animated.View
                        entering={FadeInDown.duration(400).delay(120)}
                        className="px-5 mb-4"
                    >
                        <View className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4">
                            <Text className="text-red-700 dark:text-red-300 font-semibold mb-2">
                                Bestellungen konnten nicht geladen werden
                            </Text>
                            <Text className="text-red-600 dark:text-red-300 mb-3">
                                {error}
                            </Text>
                            <TouchableOpacity
                                onPress={refreshOrders}
                                className="self-start bg-red-600 rounded-lg px-4 py-2"
                                activeOpacity={0.9}
                            >
                                <Text className="text-white font-semibold">Erneut versuchen</Text>
                            </TouchableOpacity>
                        </View>
                    </Animated.View>
                )}

                {/* Active Order Banner */}
                {activeOrder && (
                    <Animated.View
                        entering={FadeInDown.duration(500).delay(150)}
                        className="px-5 mb-6"
                    >
                        <TouchableOpacity
                            onPress={() => router.push(`/(stacks)/track/${activeOrder.id}`)}
                            activeOpacity={0.95}
                        >
                            <LinearGradient
                                colors={[palette.primary[500], palette.primary[600]]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                className="rounded-2xl p-5"
                            >
                                <View className="flex-row items-center mb-3">
                                    <View className="w-10 h-10 bg-white/20 rounded-full items-center justify-center mr-3">
                                        <Ionicons name="time" size={22} color="#fff" />
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-white/80 text-sm">Aktive Bestellung</Text>
                                        <Text className="text-white font-bold text-lg">
                                            {ORDER_STATUSES[activeOrder.status]?.label || activeOrder.status}
                                        </Text>
                                    </View>
                                </View>
                                <View className="flex-row items-center justify-between">
                                    <Text className="text-white/80">
                                        Letzte Änderung: {new Date(activeOrder.updated_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                    </Text>
                                    <View className="bg-white rounded-full px-4 py-2">
                                        <Text className="text-primary-600 font-semibold">Verfolgen</Text>
                                    </View>
                                </View>
                            </LinearGradient>
                        </TouchableOpacity>
                    </Animated.View>
                )}

                {/* Orders List */}
                <View className="px-5" style={{ gap: 12 }}>
                    {orders.map((order, index) => {
                        const statusInfo = ORDER_STATUSES[order.status] || ORDER_STATUSES.pending;
                        const date = new Date(order.created_at).toLocaleDateString("de-DE", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit"
                        });

                        return (
                            <Animated.View
                                key={order.id}
                                entering={FadeInDown.duration(400).delay(200 + index * 50)}
                            >
                                <TouchableOpacity
                                    className="bg-white dark:bg-surface-800 rounded-2xl p-5"
                                    style={Shadows.sm}
                                    activeOpacity={0.9}
                                    onPress={() => router.push(`/(stacks)/track/${order.id}`)}
                                >
                                    {/* Header */}
                                    <View className="flex-row items-center justify-between mb-3">
                                        <View>
                                            <Text className="text-surface-900 dark:text-surface-50 font-bold">
                                                {order.order_number || order.id.substring(0, 8)}
                                            </Text>
                                            <Text className="text-surface-400 text-sm mt-0.5">
                                                {date}
                                            </Text>
                                        </View>
                                        <View
                                            className="px-3 py-1.5 rounded-full"
                                            style={{ backgroundColor: `${statusInfo.color}20` }}
                                        >
                                            <Text
                                                className="text-sm font-semibold"
                                                style={{ color: statusInfo.color }}
                                            >
                                                {statusInfo.label}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Items */}
                                    <View className="mb-3">
                                        <Text
                                            className="text-surface-500 dark:text-surface-400"
                                            numberOfLines={2}
                                        >
                                            {order.items?.map((item) => `${item.quantity}x ${item.product_title}`).join(", ") || "Keine Artikel"}
                                        </Text>
                                    </View>

                                    {/* Footer */}
                                    <View className="flex-row items-center justify-between pt-3 border-t border-surface-100 dark:border-surface-700">
                                        <Text className="text-surface-900 dark:text-surface-50 font-bold">
                                            €{formatPrice(order.total)}
                                        </Text>
                                        <View className="flex-row items-center">
                                            <Text className="text-primary-500 font-semibold mr-1">
                                                Details
                                            </Text>
                                            <Ionicons name="chevron-forward" size={16} color={colors.primary} />
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            </Animated.View>
                        );
                    })}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
