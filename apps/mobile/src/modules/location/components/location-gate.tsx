import { useEffect } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRootNavigationState, useRouter, useSegments } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useLocation } from "../context/location-context";
import { palette, Colors, Shadows } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

const LocationGate = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();
    const segments = useSegments();
    const navigationState = useRootNavigationState();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];
    const { location, locations, isInitialized, isLoading, error, refreshLocations } = useLocation();

    useEffect(() => {
        // Wait for navigation to be ready and location to be initialized
        if (!navigationState?.key || !isInitialized || isLoading || error) return;

        const inLocationSelect = segments.includes('location-select' as never);
        const inAuth = segments[0] === '(auth)';

        // If no location selected and multiple locations available, redirect to selection
        if (!location && locations.length > 1 && !inLocationSelect && !inAuth) {
            router.replace('/(stacks)/location-select');
        }
        // Keep users on location select if multiple options exist (manual switching flow).
        // Only auto-leave when there is nothing to select.
        else if (location && inLocationSelect && locations.length <= 1) {
            router.replace('/(tabs)/home');
        }
    }, [location, locations, isInitialized, isLoading, error, segments, navigationState?.key]);

    // Show loading state while initializing
    if (!isInitialized || isLoading) {
        return (
            <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950">
                <View className="flex-1 items-center justify-center">
                    {/* Animated Logo/Brand */}
                    <Animated.View
                        entering={FadeIn.duration(800)}
                        className="items-center"
                    >
                        <View className="w-24 h-24 bg-primary-100 dark:bg-primary-900/30 rounded-3xl items-center justify-center mb-6">
                            <Text className="text-5xl">🍽️</Text>
                        </View>
                        <ActivityIndicator size="large" color={palette.primary[500]} />
                        <Text className="text-surface-500 dark:text-surface-400 mt-4 text-base">
                            Wird geladen...
                        </Text>
                    </Animated.View>
                </View>
            </SafeAreaView>
        );
    }

    // Show error state with retry option
    if (error) {
        return (
            <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950">
                <View className="flex-1 items-center justify-center px-6">
                    <Animated.View
                        entering={FadeInDown.duration(600)}
                        className="items-center"
                    >
                        {/* Error Icon */}
                        <View className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-3xl items-center justify-center mb-6">
                            <Ionicons name="cloud-offline-outline" size={48} color={palette.error} />
                        </View>

                        <Text className="text-2xl font-bold text-surface-900 dark:text-surface-50 text-center mb-2">
                            Verbindungsfehler
                        </Text>
                        <Text className="text-surface-500 dark:text-surface-400 text-center mb-8 px-4">
                            {error}
                        </Text>

                        <TouchableOpacity
                            onPress={refreshLocations}
                            activeOpacity={0.9}
                        >
                            <LinearGradient
                                colors={[palette.primary[500], palette.primary[600]]}
                                className="rounded-2xl px-8 py-4 flex-row items-center"
                            >
                                <Ionicons name="refresh" size={20} color="#fff" />
                                <Text className="text-white font-bold text-base ml-2">
                                    Erneut versuchen
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            </SafeAreaView>
        );
    }

    return <>{children}</>;
}

export default LocationGate;
