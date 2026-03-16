import React from 'react';
import { View, Text, TextInput } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

interface SpecialInstructionsProps {
    value: string;
    onChange: (text: string) => void;
}

export function SpecialInstructions({ value, onChange }: SpecialInstructionsProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    return (
        <Animated.View
            entering={FadeInUp.duration(400).delay(300)}
            className="mb-6"
        >
            <View className="flex-row items-center gap-2 mb-3">
                <Ionicons name="create-outline" size={18} color={colors.icon} />
                <Text className="text-lg font-bold text-surface-900 dark:text-surface-50">
                    Besondere Wünsche
                </Text>
                <Text className="text-sm text-surface-500">(optional)</Text>
            </View>

            <View className="bg-surface-100 dark:bg-surface-800 rounded-xl overflow-hidden border border-surface-200 dark:border-surface-700">
                <TextInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="z.B. ohne Zwiebeln, extra scharf..."
                    placeholderTextColor={colors.textMuted}
                    className="text-surface-900 dark:text-surface-50 text-base p-4"
                    multiline
                    numberOfLines={3}
                    style={{ minHeight: 88, textAlignVertical: 'top' }}
                />
            </View>
        </Animated.View>
    );
}
