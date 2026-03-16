import React, { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Image,
    TextInput,
    Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, FadeOut, Layout } from "react-native-reanimated";
import { useRouter } from "expo-router";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors, palette, Shadows } from "@/constants/theme";
import { useCart, CartItem } from "@/modules/cart";

export default function CartScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];
    const { cart, updateItemQuantity, removeItem, applyPromoCode, removePromoCode, clearCart } = useCart();

    const [promoInput, setPromoInput] = useState("");
    const [isApplyingPromo, setIsApplyingPromo] = useState(false);

    const formatPrice = (cents: number) =>
        (cents / 100).toFixed(2).replace(".", ",");

    const handleApplyPromo = async () => {
        if (!promoInput.trim()) return;

        setIsApplyingPromo(true);
        const success = await applyPromoCode(promoInput.trim());
        setIsApplyingPromo(false);

        if (success) {
            Alert.alert("Erfolg!", "Gutscheincode wurde angewendet.");
            setPromoInput("");
        } else {
            Alert.alert("Ungültiger Code", "Dieser Gutscheincode ist nicht gültig.");
        }
    };

    const handleClearCart = () => {
        Alert.alert(
            "Warenkorb leeren",
            "Möchten Sie wirklich alle Artikel entfernen?",
            [
                { text: "Abbrechen", style: "cancel" },
                {
                    text: "Leeren",
                    style: "destructive",
                    onPress: clearCart,
                },
            ]
        );
    };

    // Empty cart state
    if (cart.items.length === 0) {
        return (
            <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950" edges={["top"]}>
                <View className="flex-1 items-center justify-center px-8">
                    <Animated.View
                        entering={FadeInDown.duration(500)}
                        className="items-center"
                    >
                        <View className="w-28 h-28 bg-primary-100 dark:bg-primary-900/30 rounded-full items-center justify-center mb-6">
                            <Ionicons name="cart-outline" size={56} color={colors.primary} />
                        </View>
                        <Text className="text-2xl font-bold text-surface-900 dark:text-surface-50 text-center mb-2">
                            Warenkorb leer
                        </Text>
                        <Text className="text-surface-500 dark:text-surface-400 text-center mb-8">
                            Füge leckere Gerichte hinzu, um zu bestellen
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
                contentContainerStyle={{ paddingBottom: 220 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <Animated.View
                    entering={FadeInDown.duration(500).delay(100)}
                    className="px-5 pt-4 pb-4 flex-row items-center justify-between"
                >
                    <View>
                        <Text className="text-2xl font-bold text-surface-900 dark:text-surface-50">
                            Warenkorb
                        </Text>
                        <Text className="text-surface-500 dark:text-surface-400 mt-1">
                            {cart.item_count} {cart.item_count === 1 ? "Artikel" : "Artikel"}
                        </Text>
                    </View>
                    <TouchableOpacity
                        onPress={handleClearCart}
                        className="p-2"
                        activeOpacity={0.7}
                    >
                        <Ionicons name="trash-outline" size={24} color={palette.error} />
                    </TouchableOpacity>
                </Animated.View>

                {/* Cart Items */}
                <View className="px-5" style={{ gap: 12 }}>
                    {cart.items.map((item, index) => (
                        <CartItemRow
                            key={item.id}
                            item={item}
                            index={index}
                            colors={colors}
                            onUpdateQuantity={(qty) => updateItemQuantity(item.id, qty)}
                            onRemove={() => removeItem(item.id)}
                        />
                    ))}
                </View>

                {/* Promo Code */}
                <Animated.View
                    entering={FadeInDown.duration(500).delay(350)}
                    className="px-5 mt-6"
                >
                    {cart.promo_code ? (
                        <View
                            className="bg-accent-50 dark:bg-accent-900/20 border border-accent-200 dark:border-accent-800 rounded-2xl p-4 flex-row items-center"
                        >
                            <View className="w-10 h-10 bg-accent-100 dark:bg-accent-900/30 rounded-xl items-center justify-center mr-3">
                                <Ionicons name="checkmark-circle" size={22} color={colors.accent} />
                            </View>
                            <View className="flex-1">
                                <Text className="text-accent-700 dark:text-accent-300 font-semibold">
                                    {cart.promo_code}
                                </Text>
                                <Text className="text-accent-600 dark:text-accent-400 text-sm">
                                    Gutschein angewendet
                                </Text>
                            </View>
                            <TouchableOpacity onPress={removePromoCode} activeOpacity={0.7}>
                                <Ionicons name="close-circle" size={24} color={colors.accent} />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View
                            className="bg-white dark:bg-surface-800 rounded-2xl p-4 flex-row items-center"
                            style={Shadows.sm}
                        >
                            <View className="w-10 h-10 bg-accent-100 dark:bg-accent-900/30 rounded-xl items-center justify-center mr-3">
                                <Ionicons name="pricetag-outline" size={20} color={colors.accent} />
                            </View>
                            <TextInput
                                value={promoInput}
                                onChangeText={setPromoInput}
                                placeholder="Gutscheincode eingeben"
                                placeholderTextColor={colors.textMuted}
                                className="flex-1 text-surface-900 dark:text-surface-50 text-base"
                                autoCapitalize="characters"
                            />
                            <TouchableOpacity
                                onPress={handleApplyPromo}
                                disabled={isApplyingPromo || !promoInput.trim()}
                                activeOpacity={0.8}
                            >
                                <Text
                                    className={`font-semibold ${promoInput.trim() ? "text-primary-500" : "text-surface-400"
                                        }`}
                                >
                                    {isApplyingPromo ? "..." : "Anwenden"}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </Animated.View>

                {/* Order Summary */}
                <Animated.View
                    entering={FadeInDown.duration(500).delay(400)}
                    className="px-5 mt-6"
                >
                    <View
                        className="bg-white dark:bg-surface-800 rounded-2xl p-5"
                        style={Shadows.sm}
                    >
                        <Text className="text-lg font-bold text-surface-900 dark:text-surface-50 mb-4">
                            Bestellübersicht
                        </Text>

                        <View className="flex-row justify-between mb-3">
                            <Text className="text-surface-500 dark:text-surface-400">
                                Zwischensumme
                            </Text>
                            <Text className="text-surface-900 dark:text-surface-50 font-medium">
                                €{formatPrice(cart.subtotal)}
                            </Text>
                        </View>

                        <View className="flex-row justify-between mb-3">
                            <View className="flex-row items-center">
                                <Text className="text-surface-500 dark:text-surface-400">
                                    Liefergebühr
                                </Text>
                                {cart.delivery_fee === 0 && (
                                    <View className="bg-accent-100 dark:bg-accent-900/30 rounded-full px-2 py-0.5 ml-2">
                                        <Text className="text-accent-600 dark:text-accent-400 text-xs font-medium">
                                            GRATIS
                                        </Text>
                                    </View>
                                )}
                            </View>
                            <Text className="text-surface-900 dark:text-surface-50 font-medium">
                                {cart.delivery_fee === 0 ? "€0,00" : `€${formatPrice(cart.delivery_fee)}`}
                            </Text>
                        </View>

                        {cart.discount_amount > 0 && (
                            <View className="flex-row justify-between mb-3">
                                <Text className="text-accent-600 dark:text-accent-400">
                                    Rabatt
                                </Text>
                                <Text className="text-accent-600 dark:text-accent-400 font-medium">
                                    -€{formatPrice(cart.discount_amount)}
                                </Text>
                            </View>
                        )}

                        <View className="h-px bg-surface-200 dark:bg-surface-700 my-3" />

                        <View className="flex-row justify-between">
                            <Text className="text-surface-900 dark:text-surface-50 font-bold text-lg">
                                Gesamt
                            </Text>
                            <Text className="text-primary-500 font-bold text-xl">
                                €{formatPrice(cart.total)}
                            </Text>
                        </View>
                    </View>
                </Animated.View>

                {/* Free Delivery Info */}
                {cart.delivery_fee > 0 && (
                    <Animated.View
                        entering={FadeInDown.duration(500).delay(450)}
                        className="px-5 mt-4"
                    >
                        <View className="bg-primary-50 dark:bg-primary-900/20 rounded-xl p-4 flex-row items-center">
                            <Ionicons name="bicycle-outline" size={20} color={colors.primary} />
                            <Text className="text-primary-700 dark:text-primary-300 ml-3 flex-1 text-sm">
                                Noch €{formatPrice(2500 - cart.subtotal)} bis zur kostenlosen Lieferung!
                            </Text>
                        </View>
                    </Animated.View>
                )}
            </ScrollView>

            {/* Checkout Button */}
            <Animated.View
                entering={FadeInDown.duration(500).delay(500)}
                className="absolute bottom-0 left-0 right-0 p-5 bg-surface-50/98 dark:bg-surface-950/98"
                style={{ paddingBottom: 100 }}
            >
                <TouchableOpacity
                    onPress={() => router.push("/(stacks)/checkout")}
                    activeOpacity={0.9}
                >
                    <LinearGradient
                        colors={[palette.primary[500], palette.primary[600]]}
                        className="rounded-2xl p-5 flex-row items-center justify-center"
                    >
                        <Text className="text-white font-bold text-lg">
                            Zur Kasse
                        </Text>
                        <View className="bg-white/20 rounded-full px-3 py-1 ml-3">
                            <Text className="text-white font-bold">
                                €{formatPrice(cart.total)}
                            </Text>
                        </View>
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>
        </SafeAreaView>
    );
}

// ============================================================
// CART ITEM ROW
// ============================================================

interface CartItemRowProps {
    item: CartItem;
    index: number;
    colors: typeof Colors.light;
    onUpdateQuantity: (quantity: number) => void;
    onRemove: () => void;
}

function CartItemRow({ item, index, colors, onUpdateQuantity, onRemove }: CartItemRowProps) {
    const formatPrice = (cents: number) =>
        (cents / 100).toFixed(2).replace(".", ",");

    return (
        <Animated.View
            entering={FadeInDown.duration(400).delay(150 + index * 50)}
            exiting={FadeOut.duration(200)}
            layout={Layout.springify()}
        >
            <View
                className="bg-white dark:bg-surface-800 rounded-2xl p-4"
                style={Shadows.sm}
            >
                <View className="flex-row">
                    <Image
                        source={{ uri: item.product.image_url || "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200" }}
                        className="w-20 h-20 rounded-xl"
                        resizeMode="cover"
                    />
                    <View className="flex-1 ml-4 justify-between">
                        <View>
                            <Text className="text-surface-900 dark:text-surface-50 font-semibold text-base">
                                {item.product.name}
                            </Text>
                            {item.variant && (
                                <Text className="text-surface-400 text-sm">
                                    {item.variant.name}
                                </Text>
                            )}
                            {item.selected_modifiers.length > 0 && (
                                <Text className="text-surface-400 text-sm" numberOfLines={1}>
                                    + {item.selected_modifiers.map(m => m.option.name).join(", ")}
                                </Text>
                            )}
                        </View>
                        <View className="flex-row items-center justify-between mt-2">
                            <Text className="text-primary-500 font-bold">
                                €{formatPrice(item.total_price)}
                            </Text>

                            {/* Quantity Controls */}
                            <View className="flex-row items-center bg-surface-100 dark:bg-surface-700 rounded-full">
                                <TouchableOpacity
                                    onPress={() => onUpdateQuantity(item.quantity - 1)}
                                    className="w-9 h-9 items-center justify-center"
                                    activeOpacity={0.7}
                                >
                                    <Ionicons
                                        name={item.quantity === 1 ? "trash-outline" : "remove"}
                                        size={18}
                                        color={item.quantity === 1 ? palette.error : colors.text}
                                    />
                                </TouchableOpacity>
                                <Text className="text-surface-900 dark:text-surface-50 font-bold px-3 min-w-[30px] text-center">
                                    {item.quantity}
                                </Text>
                                <TouchableOpacity
                                    onPress={() => onUpdateQuantity(item.quantity + 1)}
                                    className="w-9 h-9 items-center justify-center"
                                    activeOpacity={0.7}
                                >
                                    <Ionicons name="add" size={18} color={colors.text} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Special Instructions */}
                {item.special_instructions && (
                    <View className="mt-3 pt-3 border-t border-surface-100 dark:border-surface-700">
                        <View className="flex-row items-start">
                            <Ionicons name="chatbubble-outline" size={14} color={colors.textMuted} />
                            <Text className="text-surface-500 dark:text-surface-400 text-sm ml-2 flex-1">
                                {item.special_instructions}
                            </Text>
                        </View>
                    </View>
                )}
            </View>
        </Animated.View>
    );
}
