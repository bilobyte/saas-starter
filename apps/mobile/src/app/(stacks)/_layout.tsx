import { Stack } from "expo-router";

/**
 * Route group for push-navigation flows that should NOT live in tabs.
 * Keeping these in `(stacks)` avoids bloating the tab navigator and keeps URLs clean.
 */
export default function StacksLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
            }}
        />
    );
}