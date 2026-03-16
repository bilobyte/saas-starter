import React, { useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, Stack, useLocalSearchParams } from "expo-router";
import Animated, {
    FadeIn,
    FadeInDown,
    FadeInUp,
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withRepeat,
    withSequence,
    withTiming
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors, palette } from "@/constants/theme";

export default function ConfirmationScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ orderId?: string; orderNumber?: string }>();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    const scale = useSharedValue(0);

    useEffect(() => {
        scale.value = withSpring(1, { damping: 12 });
    }, []);

    const animatedIconStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: scale.value }],
        };
    });

    return (
        <View className="flex-1 bg-surface-50 dark:bg-surface-950 items-center justify-center px-6">
            <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />

            <Animated.View
                className="w-32 h-32 rounded-full bg-primary-100 dark:bg-primary-900/30 items-center justify-center mb-8"
                style={animatedIconStyle}
            >
                <LinearGradient
                    colors={[palette.primary[400], palette.primary[600]]}
                    className="w-24 h-24 rounded-full items-center justify-center shadow-lg"
                >
                    <Ionicons name="checkmark" size={48} color="white" />
                </LinearGradient>
            </Animated.View>

            <Animated.View entering={FadeInUp.duration(600).delay(300)} className="items-center w-full">
                <Text className="text-3xl font-bold text-surface-900 dark:text-surface-50 text-center mb-3">
                    Vielen Dank!
                </Text>
                <Text className="text-surface-500 dark:text-surface-400 text-center text-lg mb-12 px-4 leading-6">
                    Deine Bestellung wurde erfolgreich entgegengenommen.
                    {"\n"}
                    {params.orderNumber ? `Bestellnummer: ${params.orderNumber}` : params.orderId ? `Bestell-ID: ${params.orderId}` : ""}
                    {"\n"}
                    Zahlung erfolgt manuell bei Lieferung/Abholung.
                </Text>

                <TouchableOpacity
                    onPress={() => {
                        router.dismissAll();
                        router.push("/(tabs)/orders");
                    }}
                    activeOpacity={0.9}
                    className="w-full mb-4"
                >
                    <LinearGradient
                        colors={[palette.primary[500], palette.primary[600]]}
                        className="w-full rounded-2xl py-4 flex-row items-center justify-center"
                    >
                        <Text className="text-white font-bold text-lg">
                            Bestellung verfolgen
                        </Text>
                    </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => {
                        router.dismissAll();
                        router.push("/(tabs)/home");
                    }}
                    className="py-4"
                >
                    <Text className="text-primary-600 dark:text-primary-400 font-semibold text-base">
                        Zurück zur Übersicht
                    </Text>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
}
