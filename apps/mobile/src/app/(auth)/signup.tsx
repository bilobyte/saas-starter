import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useAuth } from '@/modules/auth';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { palette, Colors, Shadows } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function SignupScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const { signUp, isLoading } = useAuth();

    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSignup() {
        if (!name || !phone || !email || !password) {
            Alert.alert('Fehler', 'Bitte alle Felder ausfüllen.');
            return;
        }

        setIsSubmitting(true);
        try {
            await signUp({
                name,
                phone,
                email,
                password,
            });
            router.back();
        } catch (e: any) {
            Alert.alert('Registrierung fehlgeschlagen', e?.message ?? 'Unbekannter Fehler');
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
                    <Animated.View entering={FadeInDown.duration(500).delay(50)} className="absolute top-4 left-4">
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="w-11 h-11 bg-white dark:bg-surface-800 rounded-full items-center justify-center"
                            style={Shadows.sm}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="arrow-back" size={22} color={colors.text} />
                        </TouchableOpacity>
                    </Animated.View>

                    <Animated.View entering={FadeInDown.duration(500).delay(100)} className="items-center mb-10">
                        <View className="w-20 h-20 bg-primary-100 dark:bg-primary-900/30 rounded-3xl items-center justify-center mb-4">
                            <Text className="text-4xl">🍽️</Text>
                        </View>
                        <Text className="text-3xl font-bold text-surface-900 dark:text-surface-50">
                            Konto erstellen
                        </Text>
                        <Text className="text-surface-500 dark:text-surface-400 mt-2 text-center">
                            Speichere Bestellungen und nutze alle Funktionen.
                        </Text>
                    </Animated.View>

                    <View style={{ gap: 14 }}>
                        <Animated.View entering={FadeInDown.duration(500).delay(180)}>
                            <Text className="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-2">Name</Text>
                            <TextInput
                                onChangeText={setName}
                                value={name}
                                placeholder="Max Mustermann"
                                placeholderTextColor={colors.textMuted}
                                className="bg-white dark:bg-surface-800 rounded-2xl p-4 text-base text-surface-900 dark:text-surface-50"
                                editable={!loading}
                            />
                        </Animated.View>

                        <Animated.View entering={FadeInDown.duration(500).delay(220)}>
                            <Text className="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-2">Telefon</Text>
                            <TextInput
                                onChangeText={setPhone}
                                value={phone}
                                placeholder="+49 170 1234567"
                                placeholderTextColor={colors.textMuted}
                                keyboardType="phone-pad"
                                className="bg-white dark:bg-surface-800 rounded-2xl p-4 text-base text-surface-900 dark:text-surface-50"
                                editable={!loading}
                            />
                        </Animated.View>

                        <Animated.View entering={FadeInDown.duration(500).delay(260)}>
                            <Text className="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-2">E-Mail</Text>
                            <TextInput
                                onChangeText={setEmail}
                                value={email}
                                placeholder="ihre@email.de"
                                placeholderTextColor={colors.textMuted}
                                autoCapitalize="none"
                                keyboardType="email-address"
                                className="bg-white dark:bg-surface-800 rounded-2xl p-4 text-base text-surface-900 dark:text-surface-50"
                                editable={!loading}
                            />
                        </Animated.View>

                        <Animated.View entering={FadeInDown.duration(500).delay(300)}>
                            <Text className="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-2">Passwort</Text>
                            <View className="bg-white dark:bg-surface-800 rounded-2xl flex-row items-center px-4">
                                <TextInput
                                    onChangeText={setPassword}
                                    value={password}
                                    secureTextEntry={!showPassword}
                                    placeholder="••••••••"
                                    placeholderTextColor={colors.textMuted}
                                    autoCapitalize="none"
                                    className="flex-1 py-4 text-base text-surface-900 dark:text-surface-50"
                                    editable={!loading}
                                />
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} activeOpacity={0.7}>
                                    <Ionicons
                                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                        size={20}
                                        color={colors.textMuted}
                                    />
                                </TouchableOpacity>
                            </View>
                        </Animated.View>

                        <Animated.View entering={FadeInDown.duration(500).delay(360)}>
                            <TouchableOpacity onPress={handleSignup} disabled={loading} activeOpacity={0.9}>
                                <LinearGradient
                                    colors={loading
                                        ? [palette.primary[300], palette.primary[400]]
                                        : [palette.primary[500], palette.primary[600]]
                                    }
                                    className="rounded-2xl p-4 items-center"
                                >
                                    <Text className="text-white font-bold text-lg">
                                        {loading ? 'Konto wird erstellt...' : 'Registrieren'}
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </Animated.View>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
