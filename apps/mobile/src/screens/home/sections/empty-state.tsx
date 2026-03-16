import React from "react";
import { View, Text } from "react-native";

export function EmptyState() {
    return (
        <View className="min-h-[220px] items-center justify-center px-8 py-8">
            <View className="w-24 h-24 bg-primary-100 dark:bg-primary-900/30 rounded-full items-center justify-center mb-6">
                <Text className="text-5xl">🍽️</Text>
            </View>
            <Text className="text-surface-900 dark:text-surface-50 text-xl font-bold text-center mb-2">
                Noch keine Gerichte
            </Text>
            <Text className="text-surface-500 dark:text-surface-400 text-center">
                Das Menü wird gerade vorbereitet. Schau später nochmal vorbei!
            </Text>
        </View>
    );
}
