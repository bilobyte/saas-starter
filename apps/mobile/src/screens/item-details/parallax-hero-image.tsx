import React from 'react';
import { View, TouchableOpacity, Dimensions, Platform } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
    useAnimatedStyle,
    interpolate,
    Extrapolation,
    SharedValue,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, palette } from '@/constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const IMAGE_HEIGHT = SCREEN_HEIGHT * 0.40;

interface ParallaxHeroImageProps {
    imageUrl?: string;
    onBack: () => void;
    isFavorite: boolean;
    onToggleFavorite: () => void;
    onShare: () => void;
    scrollY: SharedValue<number>;
}

export function ParallaxHeroImage({
    imageUrl,
    onBack,
    isFavorite,
    onToggleFavorite,
    onShare,
    scrollY,
}: ParallaxHeroImageProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    // Image parallax effect
    const imageContainerStyle = useAnimatedStyle(() => {
        const translateY = interpolate(
            scrollY.value,
            [-100, 0, IMAGE_HEIGHT],
            [50, 0, -IMAGE_HEIGHT * 0.5],
            Extrapolation.CLAMP
        );

        const scale = interpolate(
            scrollY.value,
            [-100, 0],
            [1.3, 1],
            Extrapolation.CLAMP
        );

        return {
            transform: [{ translateY }, { scale }],
        };
    });

    // Header background opacity
    const headerBgStyle = useAnimatedStyle(() => {
        const opacity = interpolate(
            scrollY.value,
            [IMAGE_HEIGHT * 0.5, IMAGE_HEIGHT * 0.8],
            [0, 1],
            Extrapolation.CLAMP
        );

        return {
            backgroundColor: colorScheme === 'dark'
                ? `rgba(10, 10, 10, ${opacity})`
                : `rgba(255, 255, 255, ${opacity})`,
        };
    });

    // Gradient fade on scroll
    const gradientStyle = useAnimatedStyle(() => {
        const opacity = interpolate(
            scrollY.value,
            [0, IMAGE_HEIGHT * 0.3],
            [1, 0],
            Extrapolation.CLAMP
        );
        return { opacity };
    });

    const ActionButton = ({
        onPress,
        icon,
        isActive,
        activeColor
    }: {
        onPress: () => void;
        icon: keyof typeof Ionicons.glyphMap;
        isActive?: boolean;
        activeColor?: string;
    }) => (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.7}
            className="w-10 h-10 rounded-full items-center justify-center overflow-hidden"
        >
            <BlurView
                intensity={Platform.OS === 'ios' ? 40 : 80}
                tint={colorScheme === 'dark' ? 'dark' : 'light'}
                className="absolute inset-0"
            />
            <View className="absolute inset-0 bg-white/30 dark:bg-black/30" />
            <Ionicons
                name={icon}
                size={20}
                color={isActive ? activeColor : colors.text}
            />
        </TouchableOpacity>
    );

    return (
        <>
            {/* Image Container */}
            <Animated.View
                pointerEvents="none"
                style={[
                    {
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: IMAGE_HEIGHT,
                        overflow: 'hidden',
                        zIndex: 0,
                    },
                    imageContainerStyle,
                ]}
            >
                <Image
                    source={{
                        uri: imageUrl || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800'
                    }}
                    style={{
                        width: SCREEN_WIDTH,
                        height: IMAGE_HEIGHT + 100,
                    }}
                    contentFit="cover"
                    transition={200}
                />

                {/* Bottom gradient */}
                <Animated.View
                    style={[
                        { position: 'absolute', bottom: 0, left: 0, right: 0 },
                        gradientStyle
                    ]}
                >
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.7)']}
                        style={{ height: 150 }}
                    />
                </Animated.View>
            </Animated.View>

            {/* Header */}
            <Animated.View
                style={[
                    {
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        zIndex: 50,
                    },
                    headerBgStyle,
                ]}
            >
                <SafeAreaView edges={['top']}>
                    <View className="flex-row justify-between items-center px-4 py-3">
                        {/* Back Button */}
                        <ActionButton
                            onPress={onBack}
                            icon="chevron-back"
                        />

                        {/* Right Actions */}
                        <View className="flex-row gap-2">
                            <ActionButton
                                onPress={onToggleFavorite}
                                icon={isFavorite ? 'heart' : 'heart-outline'}
                                isActive={isFavorite}
                                activeColor={palette.error}
                            />
                            <ActionButton
                                onPress={onShare}
                                icon="share-outline"
                            />
                        </View>
                    </View>
                </SafeAreaView>
            </Animated.View>
        </>
    );
}
