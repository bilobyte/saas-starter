import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { QueryClientProvider } from '@tanstack/react-query';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { queryClient } from '@/lib/query/query-client';
import { AuthGate, AuthProvider } from '@/modules/auth';
import { LocationProvider } from '@/modules/location';
import { CartProvider } from '@/modules/cart';
import { OrdersProvider } from '@/modules/orders';
import { FavoritesProvider } from '@/modules/favorites';

import "../styles/global.css";
import LocationGate from '@/modules/location/components/location-gate';


export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LocationProvider>
          <FavoritesProvider>
            <CartProvider>
              <OrdersProvider>
                <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
                  <AuthGate>
                    <LocationGate>
                      <Stack
                        screenOptions={{
                          headerShown: false
                        }}
                      >
                        <Stack.Screen name="(tabs)" />
                        <Stack.Screen name="(stacks)" />
                        <Stack.Screen name="(auth)" />
                        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
                      </Stack>
                    </LocationGate>
                  </AuthGate>
                  <StatusBar style="inverted" />
                </ThemeProvider>
              </OrdersProvider>
            </CartProvider>
          </FavoritesProvider>
        </LocationProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

