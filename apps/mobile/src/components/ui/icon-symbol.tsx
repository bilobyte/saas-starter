import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { SymbolWeight } from 'expo-symbols';
import React from 'react';
import { OpaqueColorValue, StyleProp, TextStyle } from 'react-native';

// SF Symbol to icon mapping
// Maps iOS SF Symbols to their closest equivalents in @expo/vector-icons
const SF_SYMBOL_MAP: Record<string, { iconSet: 'ionicons' | 'material'; name: string }> = {
    'house.fill': { iconSet: 'ionicons', name: 'home' },
    'house': { iconSet: 'ionicons', name: 'home-outline' },
    'person.fill': { iconSet: 'ionicons', name: 'person' },
    'person': { iconSet: 'ionicons', name: 'person-outline' },
    'gearshape.fill': { iconSet: 'ionicons', name: 'settings' },
    'gearshape': { iconSet: 'ionicons', name: 'settings-outline' },
    'cart.fill': { iconSet: 'ionicons', name: 'cart' },
    'cart': { iconSet: 'ionicons', name: 'cart-outline' },
    'magnifyingglass': { iconSet: 'ionicons', name: 'search' },
    'star.fill': { iconSet: 'ionicons', name: 'star' },
    'star': { iconSet: 'ionicons', name: 'star-outline' },
    'heart.fill': { iconSet: 'ionicons', name: 'heart' },
    'heart': { iconSet: 'ionicons', name: 'heart-outline' },
    'list.bullet': { iconSet: 'ionicons', name: 'list' },
    'bell.fill': { iconSet: 'ionicons', name: 'notifications' },
    'bell': { iconSet: 'ionicons', name: 'notifications-outline' },
};

export type IconSymbolName = keyof typeof SF_SYMBOL_MAP;

export interface IconSymbolProps {
    name: IconSymbolName | string;
    size?: number;
    color: string | OpaqueColorValue;
    style?: StyleProp<TextStyle>;
    weight?: SymbolWeight;
}

/**
 * Cross-platform icon component that maps SF Symbols to vector icons.
 * On iOS with native symbols support, you could extend this to use native SF Symbols.
 */
export function IconSymbol({ name, size = 24, color, style }: IconSymbolProps) {
    const mapping = SF_SYMBOL_MAP[name];

    if (!mapping) {
        // Fallback to a default icon if symbol is not mapped
        console.warn(`IconSymbol: Unknown symbol "${name}", using fallback`);
        return <Ionicons name="help-circle-outline" size={size} color={color} style={style} />;
    }

    if (mapping.iconSet === 'ionicons') {
        return (
            <Ionicons
                name={mapping.name as React.ComponentProps<typeof Ionicons>['name']}
                size={size}
                color={color}
                style={style}
            />
        );
    }

    return (
        <MaterialIcons
            name={mapping.name as React.ComponentProps<typeof MaterialIcons>['name']}
            size={size}
            color={color}
            style={style}
        />
    );
}
