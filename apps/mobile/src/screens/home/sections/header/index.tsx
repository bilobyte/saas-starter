import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useLocation } from "@/modules/location";
import { useCart } from "@/modules/cart";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors } from "@/constants/theme";

import { ContainerView } from "@/components/layout/container";

const HomeHeaderSection = () => {
    const router = useRouter();
    const { location } = useLocation();
    const { cart } = useCart();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    return (
        <Animated.View entering={FadeInDown.duration(600).delay(100)}>
            <ContainerView className="pt-2">
                {/* Location & Profile Row */}
                <View className="flex-row items-center justify-between mb-4">
                    <TouchableOpacity
                        className="flex-row items-center bg-surface-100 dark:bg-surface-800 rounded-full px-4 py-2.5"
                        activeOpacity={0.7}
                        onPress={() => router.push("/(stacks)/location-select")}
                    >
                        <Ionicons name="location" size={18} color={colors.primary} />
                        <Text className="text-surface-900 dark:text-surface-50 font-semibold ml-2 mr-1">
                            {location?.name || "Standort wählen"}
                        </Text>
                        <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
                    </TouchableOpacity>

                    <View className="flex-row items-center gap-2">
                        <TouchableOpacity
                            onPress={() => router.push("/(stacks)/search")}
                            className="w-11 h-11 bg-surface-100 dark:bg-surface-800 rounded-full items-center justify-center"
                            activeOpacity={0.7}
                        >
                            <Ionicons name="search" size={22} color={colors.text} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => router.push("/(tabs)/cart")}
                            className="w-11 h-11 bg-primary-500 rounded-full items-center justify-center"
                            activeOpacity={0.7}
                        >
                            <Ionicons name="cart-outline" size={22} color="#fff" />
                            {/* Badge */}
                            {cart.item_count > 0 && (
                                <View className="absolute -top-1 -right-1 w-5 h-5 bg-secondary-500 rounded-full items-center justify-center">
                                    <Text className="text-white text-xs font-bold">{cart.item_count}</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </ContainerView>
        </Animated.View>
    );
}

export default HomeHeaderSection;