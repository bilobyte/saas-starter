import { View, Text, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/modules/auth";
import { useLocation } from "@/modules/location";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { palette, Colors, Shadows } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

export default function ProfileScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];
    const { user, isAuthenticated, isGuest, isLoading, signOut } = useAuth();
    const { location, locations, clearLocation } = useLocation();

    const handleSignOut = async () => {
        Alert.alert(
            "Abmelden",
            "Möchten Sie sich wirklich abmelden?",
            [
                { text: "Abbrechen", style: "cancel" },
                {
                    text: "Abmelden",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await signOut();
                        } catch (e: any) {
                            Alert.alert("Fehler", e?.message ?? "Abmelden fehlgeschlagen");
                        }
                    },
                },
            ]
        );
    };

    const handleChangeLocation = async () => {
        if (locations.length > 1) {
            await clearLocation();
            router.replace("/(stacks)/location-select");
        }
    };

    if (isLoading) {
        return (
            <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950">
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color={palette.primary[500]} />
                </View>
            </SafeAreaView>
        );
    }

    // Guest View - Not authenticated
    if (isGuest || !isAuthenticated) {
        return (
            <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950" edges={["top"]}>
                <ScrollView
                    className="flex-1"
                    contentContainerStyle={{ paddingBottom: 100 }}
                    showsVerticalScrollIndicator={false}
                >
                    <View className="px-5 pt-4">
                        {/* Header */}
                        <Animated.View entering={FadeInDown.duration(500).delay(100)}>
                            <Text className="text-2xl font-bold text-surface-900 dark:text-surface-50 mb-2">
                                Profil
                            </Text>
                            <Text className="text-surface-500 dark:text-surface-400 mb-8">
                                Melden Sie sich an, um alle Funktionen zu nutzen
                            </Text>
                        </Animated.View>

                        {/* Guest Card */}
                        <Animated.View
                            entering={FadeInDown.duration(500).delay(200)}
                            className="bg-white dark:bg-surface-800 rounded-3xl p-6 items-center mb-6"
                            style={Shadows.md}
                        >
                            <View className="w-24 h-24 bg-surface-100 dark:bg-surface-700 rounded-full items-center justify-center mb-4">
                                <Ionicons name="person-outline" size={48} color={colors.textSecondary} />
                            </View>
                            <Text className="text-xl font-bold text-surface-900 dark:text-surface-50 mb-1">
                                Gast
                            </Text>
                            <Text className="text-surface-500 dark:text-surface-400 text-center">
                                Du nutzt die App aktuell als Gast
                            </Text>
                        </Animated.View>

                        {/* Login Button */}
                        <Animated.View entering={FadeInDown.duration(500).delay(300)}>
                            <TouchableOpacity
                                onPress={() => router.push("/(auth)/login")}
                                activeOpacity={0.9}
                            >
                                <LinearGradient
                                    colors={[palette.primary[500], palette.primary[600]]}
                                    className="rounded-2xl p-4 items-center"
                                >
                                    <Text className="text-white font-bold text-lg">
                                        Anmelden
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </Animated.View>

                        {/* Benefits */}
                        <Animated.View
                            entering={FadeInDown.duration(500).delay(400)}
                            className="mt-8"
                        >
                            <Text className="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-4 uppercase tracking-wide">
                                Vorteile eines Kontos
                            </Text>
                            <View className="gap-4">
                                <BenefitRow
                                    icon="receipt-outline"
                                    title="Bestellhistorie"
                                    description="Alle Bestellungen im Überblick"
                                    color={colors.primary}
                                />
                                <BenefitRow
                                    icon="heart-outline"
                                    title="Favoriten"
                                    description="Lieblingsgerichte speichern"
                                    color={palette.error}
                                />
                                <BenefitRow
                                    icon="flash-outline"
                                    title="Schnellbestellung"
                                    description="Mit einem Klick nachbestellen"
                                    color={palette.warning}
                                />
                                <BenefitRow
                                    icon="gift-outline"
                                    title="Exklusive Angebote"
                                    description="Rabatte nur für Mitglieder"
                                    color={palette.secondary[500]}
                                />
                            </View>
                        </Animated.View>
                    </View>
                </ScrollView>
            </SafeAreaView>
        );
    }

    // Authenticated View
    return (
        <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950" edges={["top"]}>
            <ScrollView
                className="flex-1"
                contentContainerStyle={{ paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
            >
                <View className="px-5 pt-4">
                    {/* Header */}
                    <Animated.View entering={FadeInDown.duration(500).delay(100)}>
                        <Text className="text-2xl font-bold text-surface-900 dark:text-surface-50 mb-6">
                            Profil
                        </Text>
                    </Animated.View>

                    {/* User Card */}
                    <Animated.View entering={FadeInDown.duration(500).delay(200)}>
                        <LinearGradient
                            colors={[palette.primary[500], palette.secondary[600]]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            className="rounded-3xl p-6 items-center mb-6"
                        >
                            <View className="w-24 h-24 bg-white/20 rounded-full items-center justify-center mb-4">
                                <Ionicons name="person" size={48} color="#fff" />
                            </View>
                            <Text className="text-xl font-bold text-white mb-1">
                                {user?.user_metadata?.full_name || "Benutzer"}
                            </Text>
                            <Text className="text-white/80">{user?.email}</Text>
                        </LinearGradient>
                    </Animated.View>

                    {/* Current Location */}
                    {location && (
                        <Animated.View entering={FadeInDown.duration(500).delay(250)}>
                            <TouchableOpacity
                                onPress={handleChangeLocation}
                                className="bg-white dark:bg-surface-800 rounded-2xl p-4 mb-6 flex-row items-center"
                                style={Shadows.sm}
                                activeOpacity={0.8}
                                disabled={locations.length <= 1}
                            >
                                <View className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl items-center justify-center mr-4">
                                    <Ionicons name="location" size={24} color={colors.primary} />
                                </View>
                                <View className="flex-1">
                                    <Text className="text-surface-500 dark:text-surface-400 text-sm">
                                        Aktueller Standort
                                    </Text>
                                    <Text className="text-surface-900 dark:text-surface-50 font-semibold">
                                        {location.name}
                                    </Text>
                                </View>
                                {locations.length > 1 && (
                                    <Ionicons name="swap-horizontal" size={20} color={colors.primary} />
                                )}
                            </TouchableOpacity>
                        </Animated.View>
                    )}

                    {/* Menu Items */}
                    <Animated.View
                        entering={FadeInDown.duration(500).delay(300)}
                        className="bg-white dark:bg-surface-800 rounded-2xl overflow-hidden mb-6"
                        style={Shadows.sm}
                    >
                        <MenuRow
                            icon="receipt-outline"
                            title="Bestellungen"
                            subtitle="Deine Bestellhistorie"
                            onPress={() => { }}
                            colors={colors}
                        />
                        <View className="h-px bg-surface-100 dark:bg-surface-700 mx-4" />
                        <MenuRow
                            icon="heart-outline"
                            title="Favoriten"
                            subtitle="Gespeicherte Gerichte"
                            onPress={() => { }}
                            colors={colors}
                        />
                        <View className="h-px bg-surface-100 dark:bg-surface-700 mx-4" />
                        <MenuRow
                            icon="card-outline"
                            title="Zahlungsmethoden"
                            subtitle="Karten verwalten"
                            onPress={() => { }}
                            colors={colors}
                        />
                    </Animated.View>

                    {/* Settings Section */}
                    <Animated.View
                        entering={FadeInDown.duration(500).delay(400)}
                        className="bg-white dark:bg-surface-800 rounded-2xl overflow-hidden mb-6"
                        style={Shadows.sm}
                    >
                        <MenuRow
                            icon="notifications-outline"
                            title="Benachrichtigungen"
                            subtitle="Push-Einstellungen"
                            onPress={() => { }}
                            colors={colors}
                        />
                        <View className="h-px bg-surface-100 dark:bg-surface-700 mx-4" />
                        <MenuRow
                            icon="settings-outline"
                            title="Einstellungen"
                            subtitle="App-Einstellungen"
                            onPress={() => { }}
                            colors={colors}
                        />
                        <View className="h-px bg-surface-100 dark:bg-surface-700 mx-4" />
                        <MenuRow
                            icon="help-circle-outline"
                            title="Hilfe & Support"
                            subtitle="FAQ und Kontakt"
                            onPress={() => { }}
                            colors={colors}
                        />
                    </Animated.View>

                    {/* Sign Out */}
                    <Animated.View entering={FadeInDown.duration(500).delay(500)}>
                        <TouchableOpacity
                            onPress={handleSignOut}
                            className="bg-white dark:bg-surface-800 border border-red-200 dark:border-red-900 rounded-2xl p-4 items-center flex-row justify-center"
                            activeOpacity={0.7}
                        >
                            <Ionicons name="log-out-outline" size={20} color={palette.error} />
                            <Text className="text-red-500 font-semibold ml-2">Abmelden</Text>
                        </TouchableOpacity>
                    </Animated.View>

                    {/* App Version */}
                    <Animated.View
                        entering={FadeInDown.duration(500).delay(600)}
                        className="mt-8 items-center"
                    >
                        <Text className="text-surface-400 text-sm">
                            Version 1.0.0
                        </Text>
                    </Animated.View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

// Helper Components
interface BenefitRowProps {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    description: string;
    color: string;
}

function BenefitRow({ icon, title, description, color }: BenefitRowProps) {
    return (
        <View className="flex-row items-center bg-white dark:bg-surface-800 rounded-xl p-4" style={Shadows.sm}>
            <View
                className="w-10 h-10 rounded-xl items-center justify-center mr-4"
                style={{ backgroundColor: `${color}15` }}
            >
                <Ionicons name={icon} size={22} color={color} />
            </View>
            <View className="flex-1">
                <Text className="text-surface-900 dark:text-surface-50 font-semibold">
                    {title}
                </Text>
                <Text className="text-surface-500 dark:text-surface-400 text-sm">
                    {description}
                </Text>
            </View>
        </View>
    );
}

interface MenuRowProps {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle: string;
    onPress: () => void;
    colors: typeof Colors.light;
}

function MenuRow({ icon, title, subtitle, onPress, colors }: MenuRowProps) {
    return (
        <TouchableOpacity
            onPress={onPress}
            className="flex-row items-center p-4"
            activeOpacity={0.7}
        >
            <View className="w-10 h-10 bg-surface-100 dark:bg-surface-700 rounded-xl items-center justify-center mr-4">
                <Ionicons name={icon} size={22} color={colors.text} />
            </View>
            <View className="flex-1">
                <Text className="text-surface-900 dark:text-surface-50 font-medium">
                    {title}
                </Text>
                <Text className="text-surface-500 dark:text-surface-400 text-sm">
                    {subtitle}
                </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>
    );
}
