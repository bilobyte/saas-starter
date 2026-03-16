import React, { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams, Stack } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";

import { useCart } from "@/modules/cart";
import { useOrders } from "@/modules/orders";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors, palette } from "@/constants/theme";

type PaymentMethod = "cash";

type OrderType = "delivery" | "pickup";

function toNumberParam(value: string | string[] | undefined, fallback: number): number {
    if (typeof value !== "string") return fallback;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
}

export default function PaymentScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    const { cart } = useCart();
    const { placeOrder } = useOrders();

    const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>("cash");
    const [isProcessing, setIsProcessing] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const paymentMethods: { id: PaymentMethod; name: string; icon: string }[] = [
        { id: "cash", name: "Barzahlung (MVP)", icon: "cash" },
    ];

    // Parse address from params if delivery
    const deliveryAddress = params.orderType === "delivery" ? {
        street: params.street as string,
        city: params.city as string,
        zip: params.zip as string,
        instructions: params.instructions as string,
    } : undefined;

    const quoteTotals = {
        subtotal: toNumberParam(params.quoteSubtotal, cart.subtotal),
        delivery_fee: toNumberParam(params.quoteDeliveryFee, cart.delivery_fee),
        discount_amount: toNumberParam(params.quoteDiscountAmount, cart.discount_amount),
        tax_amount: toNumberParam(params.quoteTaxAmount, 0),
        total: toNumberParam(params.quoteTotal, cart.total),
    };

    const handlePlaceOrder = async () => {
        setIsProcessing(true);
        setSubmitError(null);

        try {
            // Construct PlaceOrderInput matching the type definition
            const orderInput = {
                order_type: params.orderType as OrderType,
                customer_name: params.name as string,
                customer_phone: params.phone as string,
                delivery_address: deliveryAddress,
            };

            const order = await placeOrder(orderInput);

            router.replace({
                pathname: "/(stacks)/checkout/confirmation",
                params: {
                    orderId: order.id,
                    orderNumber: order.order_number,
                },
            });
        } catch (error) {
            const errorMessage = error instanceof Error && error.message
                ? error.message
                : "Bestellung konnte nicht verarbeitet werden. Bitte versuchen Sie es erneut.";
            setSubmitError(errorMessage);
            Alert.alert("Fehler", errorMessage);
        } finally {
            setIsProcessing(false);
        }
    };

    if (cart.items.length === 0) {
        // Should not happen usually as we check in previous screen
        return null;
    }

    const formatPrice = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");

    return (
        <View className="flex-1 bg-surface-50 dark:bg-surface-950">
            <Stack.Screen options={{ headerShown: false }} />

            {/* Header */}
            <SafeAreaView className="bg-surface-50 dark:bg-surface-950 pb-2 shadow-sm z-10" edges={["top"]}>
                <View className="flex-row items-center px-4 pt-2">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center mr-2"
                        disabled={isProcessing}
                    >
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-surface-900 dark:text-surface-50">
                        Zahlung
                    </Text>
                </View>

                {/* Progress Steps */}
                <View className="flex-row items-center justify-center mt-4 mb-2">
                    <View className="flex-row items-center opacity-50">
                        <View className="w-8 h-8 rounded-full bg-primary-500 items-center justify-center">
                            <Ionicons name="checkmark" size={16} color="#fff" />
                        </View>
                        <Text className="text-primary-500 font-semibold ml-2">Details</Text>
                    </View>
                    <View className="w-12 h-0.5 bg-primary-500 mx-2" />
                    <View className="flex-row items-center">
                        <View className="w-8 h-8 rounded-full bg-primary-500 items-center justify-center">
                            <Text className="text-white font-bold">2</Text>
                        </View>
                        <Text className="text-primary-500 font-semibold ml-2">Zahlung</Text>
                    </View>
                </View>
            </SafeAreaView>

            <ScrollView
                className="flex-1 px-5 pt-4"
                contentContainerStyle={{ paddingBottom: 150 }}
                showsVerticalScrollIndicator={false}
            >
                <Animated.View entering={FadeIn.duration(500)}>

                    {/* Summary */}
                    <View className="bg-surface-100 dark:bg-surface-800 p-5 rounded-2xl mb-6">
                        <View className="flex-row justify-between mb-2">
                            <Text className="text-surface-500 dark:text-surface-400">Summe</Text>
                            <Text className="text-surface-900 dark:text-surface-50 font-medium">€{formatPrice(quoteTotals.subtotal)}</Text>
                        </View>
                        <View className="flex-row justify-between mb-2">
                            <Text className="text-surface-500 dark:text-surface-400">Lieferung</Text>
                            <Text className="text-surface-900 dark:text-surface-50 font-medium">{quoteTotals.delivery_fee === 0 ? "Kostenlos" : `€${formatPrice(quoteTotals.delivery_fee)}`}</Text>
                        </View>
                        {quoteTotals.discount_amount > 0 && (
                            <View className="flex-row justify-between mb-2">
                                <Text className="text-accent-600 dark:text-accent-400">Rabatt</Text>
                                <Text className="text-accent-600 dark:text-accent-400 font-medium">-€{formatPrice(quoteTotals.discount_amount)}</Text>
                            </View>
                        )}
                        {quoteTotals.tax_amount > 0 && (
                            <View className="flex-row justify-between mb-2">
                                <Text className="text-surface-500 dark:text-surface-400">Steuer</Text>
                                <Text className="text-surface-900 dark:text-surface-50 font-medium">€{formatPrice(quoteTotals.tax_amount)}</Text>
                            </View>
                        )}
                        <View className="h-px bg-surface-200 dark:bg-surface-700 my-3" />
                        <View className="flex-row justify-between">
                            <Text className="text-surface-900 dark:text-surface-50 font-bold text-lg">Gesamt</Text>
                            <Text className="text-primary-500 font-bold text-xl">€{formatPrice(quoteTotals.total)}</Text>
                        </View>
                    </View>

                    {/* Payment Methods */}
                    <Text className="text-lg font-bold text-surface-900 dark:text-surface-50 mb-3">
                        Zahlungsmethode
                    </Text>
                    <View style={{ gap: 10 }}>
                        {paymentMethods.map((method) => (
                            <TouchableOpacity
                                key={method.id}
                                onPress={() => setSelectedPayment(method.id)}
                                disabled={isProcessing}
                                className={`flex-row items-center p-4 rounded-xl border-2 ${selectedPayment === method.id
                                    ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                                    : "border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800"
                                    }`}
                                activeOpacity={0.8}
                            >
                                <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${selectedPayment === method.id ? "bg-primary-100 dark:bg-primary-900/30" : "bg-surface-100 dark:bg-surface-700"
                                    }`}>
                                    <Ionicons name={method.icon as any} size={20} color={selectedPayment === method.id ? palette.primary[600] : colors.text} />
                                </View>
                                <Text className={`flex-1 font-semibold ${selectedPayment === method.id ? "text-primary-700 dark:text-primary-300" : "text-surface-900 dark:text-surface-50"}`}>
                                    {method.name}
                                </Text>
                                <View className={`w-5 h-5 rounded-full border-2 items-center justify-center ${selectedPayment === method.id ? "border-primary-500" : "border-surface-300 dark:border-surface-600"
                                    }`}>
                                    {selectedPayment === method.id && (
                                        <View className="w-3 h-3 rounded-full bg-primary-500" />
                                    )}
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <View className="mt-4 bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800 rounded-xl p-4">
                        <Text className="text-primary-700 dark:text-primary-300 font-semibold mb-1">
                            Zahlung in der Filiale / bei Lieferung
                        </Text>
                        <Text className="text-primary-700 dark:text-primary-300">
                            Im MVP ist nur manuelle Barzahlung verfügbar. Bitte zahlen Sie direkt bei Übergabe.
                        </Text>
                    </View>

                    {submitError && (
                        <View className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                            <Text className="text-red-700 dark:text-red-300 font-semibold mb-1">
                                Bestellung fehlgeschlagen
                            </Text>
                            <Text className="text-red-600 dark:text-red-300">
                                {submitError}
                            </Text>
                        </View>
                    )}

                    {/* Info */}
                    <View className="mt-8 flex-row items-start">
                        <Ionicons name="lock-closed-outline" size={16} color={colors.textMuted} style={{ marginTop: 2 }} />
                        <Text className="text-surface-400 text-xs ml-2 flex-1 leading-4">
                            Deine Zahlungsinformationen werden sicher verschlüsselt übertragen.
                            Mit deiner Bestellung akzeptierst du unsere AGB und Datenschutzbestimmungen.
                        </Text>
                    </View>
                </Animated.View>
            </ScrollView>

            {/* Footer */}
            <View className="absolute bottom-0 left-0 right-0 p-5 bg-surface-50/98 dark:bg-surface-950/98 border-t border-surface-200 dark:border-surface-800">
                <TouchableOpacity
                    onPress={handlePlaceOrder}
                    activeOpacity={0.9}
                    disabled={isProcessing}
                >
                    <LinearGradient
                        colors={[palette.primary[500], palette.primary[600]]}
                        className="rounded-2xl py-4 flex-row items-center justify-center"
                    >
                        {isProcessing ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <>
                                <Text className="text-white font-bold text-lg">
                                    Bestellung absenden (Barzahlung)
                                </Text>
                                <Ionicons
                                    name="checkmark-circle-outline"
                                    size={24}
                                    color="#fff"
                                    style={{ marginLeft: 8 }}
                                />
                            </>
                        )}
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </View>
    );
}
