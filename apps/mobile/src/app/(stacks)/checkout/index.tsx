import React, { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, Stack } from "expo-router";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";

import { useCart } from "@/modules/cart";
import { quoteCheckout } from "@/modules/orders";
import { OrderType } from "@/modules/orders";
import { useLocation } from "@/modules/location";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors, palette, Shadows } from "@/constants/theme";

export default function CheckoutScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];
    const { cart } = useCart();
    const { location } = useLocation();

    const [orderType, setOrderType] = useState<OrderType>("delivery");
    const [isQuoting, setIsQuoting] = useState(false);
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState({
        street: "",
        city: "",
        zip: "",
        instructions: "",
    });

    // Validation
    const isValid = () => {
        if (!name.trim() || !phone.trim()) return false;
        if (orderType === "delivery") {
            return address.street.trim() && address.city.trim() && address.zip.trim();
        }
        return true;
    };

    const handleNext = async () => {
        if (!isValid()) {
            Alert.alert("Fehlende Angaben", "Bitte füllen Sie alle erforderlichen Felder aus.");
            return;
        }

        if (!location?.id) {
            Alert.alert("Standort fehlt", "Bitte wählen Sie zuerst einen Standort aus.");
            return;
        }

        setIsQuoting(true);

        const quoteResponse = await quoteCheckout({
            location_id: location.id,
            order_type: orderType,
            promo_code: cart.promo_code,
            items: cart.items.map((item) => ({
                product_id: item.product.id,
                product_variant_id: item.variant?.id,
                quantity: item.quantity,
                special_instructions: item.special_instructions,
                modifier_option_ids: item.selected_modifiers.map((modifier) => modifier.option.id),
            })),
            delivery_address: orderType === "delivery" ? {
                street: address.street,
                city: address.city,
                postal_code: address.zip,
                country_code: location.country_code,
                instructions: address.instructions || undefined,
            } : undefined,
        }, location.id);

        setIsQuoting(false);

        if (!quoteResponse.ok) {
            Alert.alert("Checkout fehlgeschlagen", quoteResponse.error.message ?? "Bitte überprüfen Sie Ihre Eingaben.");
            return;
        }

        if (quoteResponse.data.quote.errors.length > 0) {
            Alert.alert("Checkout ungültig", quoteResponse.data.quote.errors[0]?.message ?? "Ein Artikel ist nicht verfügbar.");
            return;
        }

        router.push({
            pathname: "/(stacks)/checkout/payment",
            params: {
                orderType,
                name,
                phone,
                street: address.street,
                city: address.city,
                zip: address.zip,
                instructions: address.instructions,
                quoteSubtotal: String(quoteResponse.data.quote.totals.subtotal),
                quoteDeliveryFee: String(quoteResponse.data.quote.totals.delivery_fee),
                quoteDiscountAmount: String(quoteResponse.data.quote.totals.discount_amount),
                quoteTaxAmount: String(quoteResponse.data.quote.totals.tax_amount),
                quoteTotal: String(quoteResponse.data.quote.totals.total),
            }
        });
    };

    if (cart.items.length === 0) {
        router.replace("/(tabs)/cart");
        return null;
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1"
        >
            <View className="flex-1 bg-surface-50 dark:bg-surface-950">
                <Stack.Screen options={{ headerShown: false }} />

                {/* Header */}
                <SafeAreaView className="bg-surface-50 dark:bg-surface-950 pb-2 shadow-sm z-10" edges={["top"]}>
                    <View className="flex-row items-center px-4 pt-2">
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="w-10 h-10 items-center justify-center mr-2"
                        >
                            <Ionicons name="arrow-back" size={24} color={colors.text} />
                        </TouchableOpacity>
                        <Text className="text-xl font-bold text-surface-900 dark:text-surface-50">
                            Checkout
                        </Text>
                    </View>

                    {/* Progress Steps */}
                    <View className="flex-row items-center justify-center mt-4 mb-2">
                        <View className="flex-row items-center">
                            <View className="w-8 h-8 rounded-full bg-primary-500 items-center justify-center">
                                <Text className="text-white font-bold">1</Text>
                            </View>
                            <Text className="text-primary-500 font-semibold ml-2">Details</Text>
                        </View>
                        <View className="w-12 h-0.5 bg-surface-200 dark:bg-surface-700 mx-2" />
                        <View className="flex-row items-center opacity-50">
                            <View className="w-8 h-8 rounded-full bg-surface-200 dark:bg-surface-700 items-center justify-center">
                                <Text className="text-surface-500 font-bold">2</Text>
                            </View>
                            <Text className="text-surface-500 font-semibold ml-2">Zahlung</Text>
                        </View>
                    </View>
                </SafeAreaView>

                <ScrollView
                    className="flex-1 px-5 pt-4"
                    contentContainerStyle={{ paddingBottom: 120 }}
                    showsVerticalScrollIndicator={false}
                >
                    <Animated.View entering={FadeIn.duration(500)}>

                        {/* Order Type Selection */}
                        <Text className="text-lg font-bold text-surface-900 dark:text-surface-50 mb-3">
                            Bestellart
                        </Text>
                        <View className="flex-row gap-3 mb-6">
                            <TouchableOpacity
                                onPress={() => setOrderType("delivery")}
                                className={`flex-1 flex-row items-center justify-center p-4 rounded-xl border-2 ${orderType === "delivery"
                                    ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                                    : "border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800"
                                    }`}
                                activeOpacity={0.9}
                            >
                                <Ionicons
                                    name="bicycle"
                                    size={24}
                                    color={orderType === "delivery" ? palette.primary[500] : colors.textMuted}
                                />
                                <Text className={`font-bold ml-2 ${orderType === "delivery"
                                    ? "text-primary-700 dark:text-primary-300"
                                    : "text-surface-500 dark:text-surface-400"
                                    }`}>
                                    Lieferung
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setOrderType("pickup")}
                                className={`flex-1 flex-row items-center justify-center p-4 rounded-xl border-2 ${orderType === "pickup"
                                    ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                                    : "border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800"
                                    }`}
                                activeOpacity={0.9}
                            >
                                <Ionicons
                                    name="bag-handle"
                                    size={24}
                                    color={orderType === "pickup" ? palette.primary[500] : colors.textMuted}
                                />
                                <Text className={`font-bold ml-2 ${orderType === "pickup"
                                    ? "text-primary-700 dark:text-primary-300"
                                    : "text-surface-500 dark:text-surface-400"
                                    }`}>
                                    Abholung
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Order Summary */}
                        {/* <View className="bg-surface-100 dark:bg-surface-800 p-4 rounded-xl mb-6">
                            <Text className="text-surface-500 dark:text-surface-400 text-sm mb-1">
                                {cart.item_count} Artikel im Warenkorb
                            </Text>
                            <Text className="text-surface-900 dark:text-surface-50 font-bold text-lg">
                                Gesamt: {(cart.total / 100).toFixed(2).replace(".", ",")} €
                            </Text>
                        </View> */}

                        {/* Contact Info */}
                        <Text className="text-lg font-bold text-surface-900 dark:text-surface-50 mb-3">
                            Kontaktdaten
                        </Text>
                        <View className="bg-white dark:bg-surface-800 rounded-xl p-4 mb-6" style={Shadows.sm}>
                            <View className="mb-4">
                                <Text className="text-surface-500 dark:text-surface-400 text-sm mb-1 ml-1">
                                    Name *
                                </Text>
                                <TextInput
                                    value={name}
                                    onChangeText={setName}
                                    placeholder="Ihr Name"
                                    placeholderTextColor={colors.textMuted}
                                    className="bg-surface-50 dark:bg-surface-900 p-3 rounded-lg text-surface-900 dark:text-surface-50 text-base"
                                />
                            </View>
                            <View>
                                <Text className="text-surface-500 dark:text-surface-400 text-sm mb-1 ml-1">
                                    Telefonnummer *
                                </Text>
                                <TextInput
                                    value={phone}
                                    onChangeText={setPhone}
                                    placeholder="Ihre Telefonnummer"
                                    placeholderTextColor={colors.textMuted}
                                    keyboardType="phone-pad"
                                    className="bg-surface-50 dark:bg-surface-900 p-3 rounded-lg text-surface-900 dark:text-surface-50 text-base"
                                />
                            </View>
                        </View>

                        {/* Delivery Address (only if delivery) */}
                        {orderType === "delivery" && (
                            <Animated.View entering={FadeInDown.duration(400)}>
                                <Text className="text-lg font-bold text-surface-900 dark:text-surface-50 mb-3">
                                    Lieferadresse
                                </Text>
                                <View className="bg-white dark:bg-surface-800 rounded-xl p-4 mb-6" style={Shadows.sm}>
                                    <View className="mb-4">
                                        <Text className="text-surface-500 dark:text-surface-400 text-sm mb-1 ml-1">
                                            Straße und Hausnummer *
                                        </Text>
                                        <TextInput
                                            value={address.street}
                                            onChangeText={(t) => setAddress({ ...address, street: t })}
                                            placeholder="Musterstraße 12"
                                            placeholderTextColor={colors.textMuted}
                                            className="bg-surface-50 dark:bg-surface-900 p-3 rounded-lg text-surface-900 dark:text-surface-50 text-base"
                                        />
                                    </View>
                                    <View className="flex-row gap-3 mb-4">
                                        <View className="flex-1">
                                            <Text className="text-surface-500 dark:text-surface-400 text-sm mb-1 ml-1">
                                                PLZ *
                                            </Text>
                                            <TextInput
                                                value={address.zip}
                                                onChangeText={(t) => setAddress({ ...address, zip: t })}
                                                placeholder="12345"
                                                keyboardType="numeric"
                                                placeholderTextColor={colors.textMuted}
                                                className="bg-surface-50 dark:bg-surface-900 p-3 rounded-lg text-surface-900 dark:text-surface-50 text-base"
                                            />
                                        </View>
                                        <View className="flex-[2]">
                                            <Text className="text-surface-500 dark:text-surface-400 text-sm mb-1 ml-1">
                                                Stadt *
                                            </Text>
                                            <TextInput
                                                value={address.city}
                                                onChangeText={(t) => setAddress({ ...address, city: t })}
                                                placeholder="Berlin"
                                                placeholderTextColor={colors.textMuted}
                                                className="bg-surface-50 dark:bg-surface-900 p-3 rounded-lg text-surface-900 dark:text-surface-50 text-base"
                                            />
                                        </View>
                                    </View>
                                    <View>
                                        <Text className="text-surface-500 dark:text-surface-400 text-sm mb-1 ml-1">
                                            Hinweise für Fahrer (optional)
                                        </Text>
                                        <TextInput
                                            value={address.instructions}
                                            onChangeText={(t) => setAddress({ ...address, instructions: t })}
                                            placeholder="z.B. Etage, Hinterhof..."
                                            placeholderTextColor={colors.textMuted}
                                            multiline
                                            className="bg-surface-50 dark:bg-surface-900 p-3 rounded-lg text-surface-900 dark:text-surface-50 text-base min-h-[80px] align-top"
                                            style={{ textAlignVertical: 'top' }}
                                        />
                                    </View>
                                </View>
                            </Animated.View>
                        )}

                        {/* Pickup Info (only if pickup) */}
                        {orderType === "pickup" && (
                            <Animated.View entering={FadeInDown.duration(400)}>
                                <View className="bg-primary-50 dark:bg-primary-900/20 p-4 rounded-xl border border-primary-100 dark:border-primary-800 flex-row items-center">
                                    <Ionicons name="location" size={24} color={palette.primary[500]} />
                                    <View className="ml-3 flex-1">
                                        <Text className="text-surface-900 dark:text-surface-50 font-bold">
                                            Abholadresse
                                        </Text>
                                        <Text className="text-surface-600 dark:text-surface-300 mt-1">
                                            Restaurant Musterstraße 1{'\n'}
                                            10115 Berlin
                                        </Text>
                                    </View>
                                </View>
                            </Animated.View>
                        )}

                    </Animated.View>
                </ScrollView>

                {/* Footer */}
                <View className="absolute bottom-0 left-0 right-0 p-5 bg-surface-50/98 dark:bg-surface-950/98 border-t border-surface-200 dark:border-surface-800">
                    <TouchableOpacity
                        onPress={handleNext}
                        activeOpacity={0.9}
                        disabled={!isValid() || isQuoting}
                    >
                        <LinearGradient
                            colors={isValid() && !isQuoting ? [palette.primary[500], palette.primary[600]] : ["#E5E5E5", "#E5E5E5"]}
                            className={`rounded-2xl py-4 flex-row items-center justify-center ${!isValid() || isQuoting ? "opacity-70" : ""}`}
                        >
                            {isQuoting ? (
                                <>
                                    <ActivityIndicator size="small" color={colors.textMuted} />
                                    <Text className="font-bold text-lg text-surface-500 ml-2">
                                        Preise werden geprüft...
                                    </Text>
                                </>
                            ) : (
                                <>
                                    <Text className={`font-bold text-lg ${isValid() ? "text-white" : "text-surface-400"}`}>
                                        Weiter zur Zahlung
                                    </Text>
                                    <Ionicons
                                        name="arrow-forward"
                                        size={20}
                                        color={isValid() ? "#fff" : colors.textMuted}
                                        style={{ marginLeft: 8 }}
                                    />
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}
