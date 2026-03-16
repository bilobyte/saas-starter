import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useAuth } from '@/modules/auth';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { palette, Colors, Shadows } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function LoginScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const { signIn, isLoading } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    async function handleSignIn() {
        if (!email || !password) {
            Alert.alert('Fehler', 'Bitte E-Mail und Passwort eingeben');
            return;
        }

        setIsSubmitting(true);
        try {
            await signIn(email, password);
            // Navigate back to profile after successful login
            router.back();
        } catch (e: any) {
            Alert.alert('Anmeldung fehlgeschlagen', e?.message ?? 'Unbekannter Fehler');
        } finally {
            setIsSubmitting(false);
        }
    }

    const loading = isLoading || isSubmitting;

    return (
        <SafeAreaView className="flex-1 bg-surface-50 dark:bg-surface-950">
            <Stack.Screen options={{ headerShown: false }} />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <View className="flex-1 justify-center px-6">
                    {/* Back Button */}
                    <Animated.View
                        entering={FadeInDown.duration(500).delay(50)}
                        className="absolute top-4 left-4"
                    >
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="w-11 h-11 bg-white dark:bg-surface-800 rounded-full items-center justify-center"
                            style={Shadows.sm}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="arrow-back" size={22} color={colors.text} />
                        </TouchableOpacity>
                    </Animated.View>

                    {/* Header */}
                    <Animated.View
                        entering={FadeInDown.duration(500).delay(100)}
                        className="items-center mb-10"
                    >
                        <View className="w-20 h-20 bg-primary-100 dark:bg-primary-900/30 rounded-3xl items-center justify-center mb-4">
                            <Text className="text-4xl">🍽️</Text>
                        </View>
                        <Text className="text-3xl font-bold text-surface-900 dark:text-surface-50">
                            Willkommen zurück
                        </Text>
                        <Text className="text-surface-500 dark:text-surface-400 mt-2 text-center">
                            Melden Sie sich an, um fortzufahren
                        </Text>
                    </Animated.View>

                    {/* Form */}
                    <View style={{ gap: 16 }}>
                        {/* Email Input */}
                        <Animated.View entering={FadeInDown.duration(500).delay(200)}>
                            <Text className="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-2">
                                E-Mail
                            </Text>
                            <View
                                className="bg-white dark:bg-surface-800 rounded-2xl flex-row items-center px-4"
                                style={Shadows.sm}
                            >
                                <Ionicons name="mail-outline" size={20} color={colors.textMuted} />
                                <TextInput
                                    onChangeText={setEmail}
                                    value={email}
                                    placeholder="ihre@email.de"
                                    placeholderTextColor={colors.textMuted}
                                    autoCapitalize="none"
                                    className="flex-1 py-4 px-3 text-base text-surface-900 dark:text-surface-50"
                                    keyboardType="email-address"
                                    autoComplete="email"
                                    editable={!loading}
                                />
                            </View>
                        </Animated.View>

                        {/* Password Input */}
                        <Animated.View entering={FadeInDown.duration(500).delay(300)}>
                            <Text className="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-2">
                                Passwort
                            </Text>
                            <View
                                className="bg-white dark:bg-surface-800 rounded-2xl flex-row items-center px-4"
                                style={Shadows.sm}
                            >
                                <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} />
                                <TextInput
                                    onChangeText={setPassword}
                                    value={password}
                                    secureTextEntry={!showPassword}
                                    placeholder="••••••••"
                                    placeholderTextColor={colors.textMuted}
                                    autoCapitalize="none"
                                    className="flex-1 py-4 px-3 text-base text-surface-900 dark:text-surface-50"
                                    editable={!loading}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowPassword(!showPassword)}
                                    activeOpacity={0.7}
                                >
                                    <Ionicons
                                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                                        size={20}
                                        color={colors.textMuted}
                                    />
                                </TouchableOpacity>
                            </View>
                        </Animated.View>

                        {/* Forgot Password */}
                        <Animated.View
                            entering={FadeInDown.duration(500).delay(350)}
                            className="items-end"
                        >
                            <TouchableOpacity activeOpacity={0.7}>
                                <Text className="text-primary-500 font-semibold">
                                    Passwort vergessen?
                                </Text>
                            </TouchableOpacity>
                        </Animated.View>

                        {/* Sign In Button */}
                        <Animated.View entering={FadeInDown.duration(500).delay(400)}>
                            <TouchableOpacity
                                onPress={handleSignIn}
                                disabled={loading}
                                activeOpacity={0.9}
                            >
                                <LinearGradient
                                    colors={loading
                                        ? [palette.primary[300], palette.primary[400]]
                                        : [palette.primary[500], palette.primary[600]]
                                    }
                                    className="rounded-2xl p-4 items-center"
                                >
                                    {loading ? (
                                        <View className="flex-row items-center">
                                            <Text className="text-white font-bold text-lg">
                                                Wird angemeldet...
                                            </Text>
                                        </View>
                                    ) : (
                                        <Text className="text-white font-bold text-lg">
                                            Anmelden
                                        </Text>
                                    )}
                                </LinearGradient>
                            </TouchableOpacity>
                        </Animated.View>

                        {/* Divider */}
                        <Animated.View
                            entering={FadeInDown.duration(500).delay(450)}
                            className="flex-row items-center my-4"
                        >
                            <View className="flex-1 h-px bg-surface-200 dark:bg-surface-700" />
                            <Text className="text-surface-400 mx-4">oder</Text>
                            <View className="flex-1 h-px bg-surface-200 dark:bg-surface-700" />
                        </Animated.View>

                        {/* Social Buttons */}
                        <Animated.View
                            entering={FadeInDown.duration(500).delay(500)}
                            style={{ gap: 12 }}
                        >
                            <TouchableOpacity
                                className="bg-white dark:bg-surface-800 rounded-2xl p-4 flex-row items-center justify-center"
                                style={Shadows.sm}
                                activeOpacity={0.8}
                            >
                                <Ionicons name="logo-apple" size={22} color={colors.text} />
                                <Text className="text-surface-900 dark:text-surface-50 font-semibold ml-3">
                                    Mit Apple fortfahren
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                className="bg-white dark:bg-surface-800 rounded-2xl p-4 flex-row items-center justify-center"
                                style={Shadows.sm}
                                activeOpacity={0.8}
                            >
                                <Ionicons name="logo-google" size={22} color="#DB4437" />
                                <Text className="text-surface-900 dark:text-surface-50 font-semibold ml-3">
                                    Mit Google fortfahren
                                </Text>
                            </TouchableOpacity>
                        </Animated.View>

                        {/* Sign Up Link */}
                        <Animated.View
                            entering={FadeInDown.duration(500).delay(550)}
                            className="flex-row items-center justify-center mt-4"
                        >
                            <Text className="text-surface-500 dark:text-surface-400">
                                Noch kein Konto?{' '}
                            </Text>
                            <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/(auth)/signup')}>
                                <Text className="text-primary-500 font-semibold">
                                    Registrieren
                                </Text>
                            </TouchableOpacity>
                        </Animated.View>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
