import '@/global.css';
import { NAV_THEME } from '@/lib/theme';
import { Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import useDBMigrations from '@/hooks/useDBMigration';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useDrizzleStudio } from 'expo-drizzle-studio-plugin';
import { expoDBFile } from '@/lib/db';
import { PortalHost } from '@rn-primitives/portal';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { TestProvider } from '@/components/provider/TestProvider';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, Button, Text, View } from 'react-native';

export { ErrorBoundary } from 'expo-router';

void SplashScreen.preventAutoHideAsync();
const queryClient = new QueryClient();

export default function RootLayout() {
  const { colorScheme } = useColorScheme();

  useDrizzleStudio(__DEV__ ? expoDBFile : null);
  const { status, retry } = useDBMigrations();

  useEffect(() => {
    if (status !== 'loading') SplashScreen.hide();
  }, [status]);

  if (status !== 'ready') {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-background">
        {status === 'loading' ? (
          <ActivityIndicator />
        ) : (
          <>
            <Text className="text-foreground">Could not prepare your flashcards.</Text>
            <Button title="Try again" onPress={retry} />
          </>
        )}
      </View>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={NAV_THEME[colorScheme ?? 'light']}>
        <GestureHandlerRootView>
          <TestProvider>
            <View className="flex-1 bg-background">
              <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
              <SafeAreaView className="flex-1">
                <Stack>
                  <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                </Stack>
              </SafeAreaView>
              <PortalHost />
            </View>
          </TestProvider>
        </GestureHandlerRootView>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
