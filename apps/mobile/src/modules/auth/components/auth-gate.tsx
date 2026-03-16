import type { ReactNode } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors, palette } from "@/constants/theme";
import { useAuth } from "../context/auth-context";

export function AuthGate({ children }: { children: ReactNode }) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];
    const { isLoading, session, error, retryGuestBootstrap } = useAuth();

    if (isLoading && !session) {
        return (
            <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950">
                <View className="flex-1 items-center justify-center px-8">
                    <ActivityIndicator size="large" color={palette.primary[500]} />
                    <Text className="text-surface-500 dark:text-surface-400 mt-4 text-center">
                        Authentifizierung wird vorbereitet...
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!session && error) {
        return (
            <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950">
                <View className="flex-1 items-center justify-center px-8">
                    <View className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full items-center justify-center mb-5">
                        <Ionicons name="warning-outline" size={40} color={colors.error} />
                    </View>
                    <Text className="text-xl font-bold text-surface-900 dark:text-surface-50 text-center mb-2">
                        Verbindung fehlgeschlagen
                    </Text>
                    <Text className="text-surface-500 dark:text-surface-400 text-center mb-8">
                        {error}
                    </Text>
                    <TouchableOpacity onPress={retryGuestBootstrap} activeOpacity={0.9}>
                        <LinearGradient
                            colors={[palette.primary[500], palette.primary[600]]}
                            className="rounded-2xl px-8 py-4"
                        >
                            <Text className="text-white font-bold text-base">Erneut versuchen</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return <>{children}</>;
}
