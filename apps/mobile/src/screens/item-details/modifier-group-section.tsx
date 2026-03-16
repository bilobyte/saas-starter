import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { PublicModifierOption } from '@starter/types';
import { ModifierGroup } from '@/modules/catalog/types';
import { SelectedModifier } from './types';
import { palette } from '@/constants/theme';

interface ModifierGroupSectionProps {
    modifierGroup: ModifierGroup;
    selectedModifiers: SelectedModifier[];
    onToggle: (groupId: string, groupName: string, option: PublicModifierOption) => void;
    formatPrice: (cents: number) => string;
    index: number;
}

export function ModifierGroupSection({
    modifierGroup,
    selectedModifiers,
    onToggle,
    formatPrice,
    index,
}: ModifierGroupSectionProps) {
    const availableOptions = modifierGroup.options?.filter(o => o.is_available) || [];
    if (availableOptions.length === 0) return null;

    const isModifierSelected = (optionId: string) =>
        selectedModifiers.some(m => m.group_id === modifierGroup.id && m.option.id === optionId);

    const selectedCount = selectedModifiers.filter(m => m.group_id === modifierGroup.id).length;
    const isSingleSelect = modifierGroup.max_select === 1;

    return (
        <Animated.View
            entering={FadeInUp.duration(400).delay(200 + index * 50)}
            className="mb-6"
        >
            {/* Header */}
            <View className="flex-row items-center justify-between mb-4">
                <View className="flex-row items-center gap-2">
                    <Text className="text-lg font-bold text-surface-900 dark:text-surface-50">
                        {modifierGroup.name}
                    </Text>
                    {modifierGroup.required && (
                        <View className="bg-red-100 dark:bg-red-900/30 px-2 py-0.5 rounded">
                            <Text className="text-red-600 dark:text-red-400 text-xs font-bold">
                                Pflicht
                            </Text>
                        </View>
                    )}
                </View>

                {modifierGroup.max_select && modifierGroup.max_select > 1 && (
                    <Text className="text-sm text-surface-500">
                        {selectedCount}/{modifierGroup.max_select} gewählt
                    </Text>
                )}
            </View>

            {/* Options */}
            <View className="gap-2">
                {availableOptions.map(option => {
                    const isSelected = isModifierSelected(option.id);
                    return (
                        <TouchableOpacity
                            key={option.id}
                            onPress={() => onToggle(modifierGroup.id, modifierGroup.name, option)}
                            className={`flex-row items-center justify-between p-4 rounded-xl ${isSelected
                                    ? 'bg-primary-50 dark:bg-primary-950/50 border border-primary-500'
                                    : 'bg-surface-100 dark:bg-surface-800 border border-transparent'
                                }`}
                            activeOpacity={0.7}
                        >
                            <View className="flex-row items-center flex-1 gap-3">
                                {/* Checkbox/Radio */}
                                <View
                                    className={`w-5 h-5 items-center justify-center ${isSingleSelect ? 'rounded-full' : 'rounded'
                                        } ${isSelected
                                            ? 'bg-primary-500'
                                            : 'border-2 border-surface-300 dark:border-surface-600'
                                        }`}
                                >
                                    {isSelected && (
                                        <Ionicons
                                            name={isSingleSelect ? 'ellipse' : 'checkmark'}
                                            size={isSingleSelect ? 8 : 14}
                                            color="#fff"
                                        />
                                    )}
                                </View>

                                <Text className={`flex-1 font-medium ${isSelected
                                        ? 'text-primary-700 dark:text-primary-300'
                                        : 'text-surface-800 dark:text-surface-200'
                                    }`}>
                                    {option.name}
                                </Text>
                            </View>

                            {option.price_adjustment > 0 && (
                                <Text className={`font-semibold ${isSelected
                                        ? 'text-primary-600 dark:text-primary-400'
                                        : 'text-surface-600 dark:text-surface-400'
                                    }`}>
                                    +€{formatPrice(option.price_adjustment)}
                                </Text>
                            )}
                        </TouchableOpacity>
                    );
                })}
            </View>
        </Animated.View>
    );
}
