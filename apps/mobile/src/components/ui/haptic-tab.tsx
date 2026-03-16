import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { GestureResponderEvent, Pressable } from 'react-native';

/**
 * A tab bar button with haptic feedback on iOS.
 * Provides a subtle vibration when the user presses on a tab.
 */
export function HapticTab(props: BottomTabBarButtonProps) {
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityState={props.accessibilityState}
            android_ripple={{ borderless: true }}
            onPress={props.onPress}
            onLongPress={props.onLongPress}
            onPressIn={(event: GestureResponderEvent) => {
                // Trigger light haptic feedback
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            style={props.style}
            testID={props.testID}
        >
            {props.children as React.ReactNode}
        </Pressable>
    );
}
