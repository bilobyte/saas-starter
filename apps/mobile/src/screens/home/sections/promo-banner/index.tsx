import { View, Text, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { palette } from "@/constants/theme";
import { ContainerView } from "@/components/layout/container";

const PromoBannerSection = () => {
    return (
        <Animated.View
            entering={FadeInDown.duration(600).delay(200)}
        >
            <ContainerView marginBottom={true}>
                <TouchableOpacity activeOpacity={0.9}>
                    <LinearGradient
                        colors={[palette.primary[500], palette.secondary[600]]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        className="rounded-3xl p-5 overflow-hidden"
                        style={{ minHeight: 160 }}
                    >
                        {/* Background decoration */}
                        <View className="absolute right-0 top-0 w-40 h-40 rounded-full bg-white/10 -mr-10 -mt-10" />
                        <View className="absolute right-10 bottom-0 w-24 h-24 rounded-full bg-white/5 -mb-8" />

                        <View className="flex-1 justify-between">
                            <View>
                                <View className="bg-white/20 self-start px-3 py-1 rounded-full mb-3">
                                    <Text className="text-white text-xs font-semibold">🔥 Heute Spezial</Text>
                                </View>
                                <Text className="text-white text-2xl font-bold mb-1">
                                    30% Rabatt
                                </Text>
                                <Text className="text-white/80 text-base">
                                    Auf alle Burger-Menüs
                                </Text>
                            </View>

                            <View className="flex-row items-center justify-between mt-4">
                                <View className="bg-white rounded-full px-5 py-2.5">
                                    <Text className="text-primary-600 font-bold">Jetzt bestellen</Text>
                                </View>
                                <Text className="text-white/60 text-sm">Noch 2h 34min</Text>
                            </View>
                        </View>
                    </LinearGradient>
                </TouchableOpacity>
            </ContainerView>
        </Animated.View>
    );
}

export default PromoBannerSection;