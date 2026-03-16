import { Category } from "@/modules/catalog/types";
import { Text, View, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Spacing, Colors, Shadows } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { ContainerView } from "@/components/layout/container";

type CategoryListProps = {
    categories: Category[];
}

const categoryIcons: Record<string, string> = {
    burger: "🍔",
    pizza: "🍕",
    salat: "🥗",
    dessert: "🍰",
    getränke: "🥤",
    drinks: "🍹",
    breakfast: "🍳",
    pasta: "🍝",
    sushi: "🍱",
    default: "🍽️",
};

const getCategoryIcon = (name: string) => {
    const key = name.toLowerCase();
    for (const [keyword, icon] of Object.entries(categoryIcons)) {
        if (key.includes(keyword)) return icon;
    }
    return categoryIcons.default;
};

export const CategoryList = ({ categories }: CategoryListProps) => {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    return (
        <Animated.View
            entering={FadeInDown.duration(600).delay(500)}
        >
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, gap: Spacing.md }}
                
            >
                {categories.map((category) => (
                    <CategoryItem key={category.id} category={category} />
                ))}
            </ScrollView>
        </Animated.View>
    );
};

const CategoryItem = ({ category }: { category: Category }) => {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    return (
        <TouchableOpacity
            key={category.id}
            onPress={() => router.push(`/(stacks)/category/${category.id}`)}
            activeOpacity={0.8}
            className="bg-surface-100 dark:bg-surface-800 rounded-2xl p-3 items-center min-w-[100px]"
            style={Shadows.sm}
        >
            <View className="w-12 h-12 bg-white dark:bg-surface-700 rounded-xl items-center justify-center mb-2">
                <Text className="text-2xl">{getCategoryIcon(category.name)}</Text>
            </View>
            <Text
                className="text-surface-900 dark:text-surface-50 font-semibold text-sm text-center"
                numberOfLines={1}
            >
                {category.name}
            </Text>
        </TouchableOpacity>
    );
};