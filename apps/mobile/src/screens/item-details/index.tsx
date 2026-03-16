import React, { useState, useMemo } from 'react';
import { View, Dimensions, Share, Alert } from 'react-native';
import { Stack } from 'expo-router';
import Animated, {
    useAnimatedScrollHandler,
    useSharedValue,
} from 'react-native-reanimated';
import { PublicModifierOption } from '@starter/types';
import { Product, ProductVariant } from '@/modules/catalog/types';
import { SelectedModifier } from './types';
import { ParallaxHeroImage } from './parallax-hero-image';
import { ItemHeader } from './item-header';
import { VariantSelector } from './variant-selector';
import { ModifierGroupSection } from './modifier-group-section';
import { SpecialInstructions } from './special-instructions';
import { AddToCartBar } from './add-to-cart-bar';
import { useFavorites } from '@/modules/favorites';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const IMAGE_HEIGHT = SCREEN_HEIGHT * 0.40;

interface ItemDetailsContentProps {
    item: Product;
    onAddToCart: (params: {
        product: Product;
        variant?: ProductVariant;
        selected_modifiers: SelectedModifier[];
        quantity: number;
        special_instructions?: string;
    }) => void;
    onBack: () => void;
}

export function ItemDetailsContent({ item, onAddToCart, onBack }: ItemDetailsContentProps) {
    const scrollY = useSharedValue(0);
    const { isFavorite, toggleFavorite } = useFavorites();

    // State
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>();
    const [selectedModifiers, setSelectedModifiers] = useState<SelectedModifier[]>([]);
    const [quantity, setQuantity] = useState(1);
    const [specialInstructions, setSpecialInstructions] = useState('');

    // Initialize default variant when item loads
    React.useEffect(() => {
        if (item?.variants?.length) {
            const defaultVariant = item.variants.find(v => v.is_default) || item.variants[0];
            setSelectedVariant(defaultVariant);
        }
    }, [item]);

    // Price calculation
    const calculateItemPrice = (
        product: Product,
        variant?: ProductVariant,
        modifiers: SelectedModifier[] = []
    ): number => {
        let price = variant?.price_amount ?? product.price_amount ?? 0;

        for (const mod of modifiers) {
            if (mod.option.price_adjustment) {
                price += mod.option.price_adjustment;
            }
        }

        return price;
    };

    const totalPrice = useMemo(() => {
        const unitPrice = calculateItemPrice(item, selectedVariant, selectedModifiers);
        return unitPrice * quantity;
    }, [item, selectedVariant, selectedModifiers, quantity]);

    const formatPrice = (cents: number) => (cents / 100).toFixed(2).replace('.', ',');

    // Modifier toggle handler
    const handleModifierToggle = (
        groupId: string,
        groupName: string,
        option: PublicModifierOption
    ) => {
        const group = item?.modifier_groups?.find(mg => mg.id === groupId);
        if (!group) return;

        const maxSelection = group.max_select ?? 1;

        setSelectedModifiers(prev => {
            const existingIndex = prev.findIndex(
                m => m.group_id === groupId && m.option.id === option.id
            );

            if (existingIndex >= 0) {
                return prev.filter((_, i) => i !== existingIndex);
            }

            const currentGroupCount = prev.filter(m => m.group_id === groupId).length;

            if (maxSelection === 1) {
                return [
                    ...prev.filter(m => m.group_id !== groupId),
                    { group_id: groupId, group_name: groupName, option },
                ];
            } else if (maxSelection === 0 || currentGroupCount < maxSelection) {
                return [...prev, { group_id: groupId, group_name: groupName, option }];
            }

            return prev;
        });
    };

    const handleAddToCart = () => {
        onAddToCart({
            product: item,
            variant: selectedVariant,
            selected_modifiers: selectedModifiers,
            quantity,
            special_instructions: specialInstructions.trim() || undefined,
        });
        onBack();
    };

    const handleShare = async () => {
        try {
            const price = formatPrice(selectedVariant?.price_amount ?? item.price_amount ?? 0);
            const message = item.description
                ? `${item.name}\n\n${item.description}\n\nPreis: €${price}`
                : `${item.name}\n\nPreis: €${price}`;

            await Share.share({
                message,
                title: item.name,
            });
        } catch (error) {
            Alert.alert('Fehler', 'Artikel konnte nicht geteilt werden');
        }
    };

    const scrollHandler = useAnimatedScrollHandler({
        onScroll: (event) => {
            scrollY.value = event.contentOffset.y;
        },
    });

    return (
        <View className="flex-1 bg-surface-50 dark:bg-surface-950">
            <Stack.Screen options={{ headerShown: false }} />

            {/* Parallax Hero */}
            <ParallaxHeroImage
                imageUrl={item.image_url ?? undefined}
                onBack={onBack}
                isFavorite={isFavorite(item.id)}
                onToggleFavorite={() => toggleFavorite(item.id)}
                onShare={handleShare}
                scrollY={scrollY}
            />

            {/* Scrollable Content */}
            <Animated.ScrollView
                onScroll={scrollHandler}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingTop: IMAGE_HEIGHT - 24,
                    paddingBottom: 160,
                }}
                className="flex-1"
            >
                {/* Content Card */}
                <View className="bg-surface-50 dark:bg-surface-950 rounded-t-3xl px-5 pt-6 min-h-screen">
                    {/* Header */}
                    <ItemHeader
                        item={item}
                        selectedVariantPrice={selectedVariant?.price_amount}
                        formatPrice={formatPrice}
                    />

                    {/* Variants */}
                    {item.variants && item.variants.length > 0 && (
                        <VariantSelector
                            variants={item.variants}
                            selectedVariant={selectedVariant}
                            onSelect={setSelectedVariant}
                            formatPrice={formatPrice}
                        />
                    )}

                    {/* Modifier Groups */}
                    {item.modifier_groups?.map((mg, index) => (
                        <ModifierGroupSection
                            key={mg.id}
                            modifierGroup={mg}
                            selectedModifiers={selectedModifiers}
                            onToggle={handleModifierToggle}
                            formatPrice={formatPrice}
                            index={index}
                        />
                    ))}

                    {/* Special Instructions */}
                    <SpecialInstructions
                        value={specialInstructions}
                        onChange={setSpecialInstructions}
                    />
                </View>
            </Animated.ScrollView>

            {/* Bottom Bar */}
            <AddToCartBar
                quantity={quantity}
                totalPrice={totalPrice}
                onQuantityChange={setQuantity}
                onAddToCart={handleAddToCart}
                formatPrice={formatPrice}
            />
        </View>
    );
}
