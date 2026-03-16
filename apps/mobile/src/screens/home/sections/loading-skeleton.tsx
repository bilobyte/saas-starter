import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { palette } from "@/constants/theme";

export function LoadingSkeleton() {
    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-surface-950">
            <View className="flex-1 items-center justify-center">
                <ActivityIndicator size="large" color={palette.primary[500]} />
                <Text className="text-surface-500 dark:text-surface-400 mt-4">
                    Menü wird geladen...
                </Text>
            </View>
        </SafeAreaView>
    );
}
