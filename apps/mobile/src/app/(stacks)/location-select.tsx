import { View, Text, TouchableOpacity, ActivityIndicator, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocation } from "@/modules/location";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { PublicLocation } from "@starter/types";
import { palette, Colors, Shadows } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

export default function LocationSelectScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];
    const { locations, isLoading, error, selectLocation, refreshLocations } = useLocation();

    if (isLoading) {
        return (
            <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950">
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color={palette.primary[500]} />
                    <Text className="text-surface-500 dark:text-surface-400 mt-4">
                        Standorte werden geladen...
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    if (error) {
        return (
            <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950">
                <View className="flex-1 items-center justify-center px-6">
                    <View className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full items-center justify-center mb-4">
                        <Ionicons name="alert-circle-outline" size={48} color={palette.error} />
                    </View>
                    <Text className="text-lg font-semibold text-surface-900 dark:text-surface-50 text-center">
                        Fehler beim Laden
                    </Text>
                    <Text className="text-surface-500 dark:text-surface-400 text-center mt-2">
                        {error}
                    </Text>
                    <TouchableOpacity
                        onPress={refreshLocations}
                        activeOpacity={0.9}
                        className="mt-6"
                    >
                        <LinearGradient
                            colors={[palette.primary[500], palette.primary[600]]}
                            className="rounded-xl px-6 py-3"
                        >
                            <Text className="text-white font-semibold">Erneut versuchen</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    if (locations.length === 0) {
        return (
            <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950">
                <View className="flex-1 items-center justify-center px-6">
                    <View className="w-20 h-20 bg-surface-200 dark:bg-surface-700 rounded-full items-center justify-center mb-4">
                        <Ionicons name="location-outline" size={48} color={colors.textSecondary} />
                    </View>
                    <Text className="text-lg font-semibold text-surface-900 dark:text-surface-50 text-center">
                        Keine Standorte verfügbar
                    </Text>
                    <Text className="text-surface-500 dark:text-surface-400 text-center mt-2">
                        Es sind derzeit keine Standorte eingerichtet.
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    const handleSelectLocation = async (location: PublicLocation) => {
        await selectLocation(location);
        router.replace("/(tabs)/home");
    };

    return (
        <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950">
            <ScrollView
                className="flex-1"
                contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <Animated.View
                    entering={FadeInDown.duration(500).delay(100)}
                    className="mb-8"
                >
                    <View className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-2xl items-center justify-center mb-4">
                        <Ionicons name="location" size={32} color={colors.primary} />
                    </View>
                    <Text className="text-3xl font-bold text-surface-900 dark:text-surface-50">
                        Standort wählen
                    </Text>
                    <Text className="text-surface-500 dark:text-surface-400 mt-2 text-base">
                        Wählen Sie den Standort, bei dem Sie bestellen möchten
                    </Text>
                </Animated.View>

                {/* Location Cards */}
                <View style={{ gap: 12 }}>
                    {locations.map((location, index) => (
                        <Animated.View
                            key={location.id}
                            entering={FadeInDown.duration(400).delay(200 + index * 100)}
                        >
                            <TouchableOpacity
                                onPress={() => handleSelectLocation(location)}
                                className="bg-white dark:bg-surface-800 rounded-2xl p-5"
                                style={Shadows.md}
                                activeOpacity={0.9}
                            >
                                <View className="flex-row items-start">
                                    <LinearGradient
                                        colors={[palette.primary[400], palette.primary[600]]}
                                        className="w-14 h-14 rounded-xl items-center justify-center mr-4"
                                    >
                                        <Ionicons name="storefront" size={28} color="#fff" />
                                    </LinearGradient>
                                    <View className="flex-1">
                                        <Text className="text-lg font-bold text-surface-900 dark:text-surface-50">
                                            {location.name}
                                        </Text>
                                        <Text className="text-surface-500 dark:text-surface-400 mt-1">
                                            {location.address_line1}
                                        </Text>
                                        <Text className="text-surface-500 dark:text-surface-400">
                                            {location.postal_code} {location.city}
                                        </Text>
                                    </View>
                                    <View className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full items-center justify-center">
                                        <Ionicons name="arrow-forward" size={20} color={colors.primary} />
                                    </View>
                                </View>
                            </TouchableOpacity>
                        </Animated.View>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
