import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useFocusEffect, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/useColorScheme';
import { getAuthToken } from '@/utils/auth';
import { useCallback, useEffect, useState } from 'react';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const pathname = usePathname();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [authResolved, setAuthResolved] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  
  
useFocusEffect(
  useCallback(() => {
    console.log('useFocusEffect triggered');
    const checkAuth = async () => {
      setAuthResolved(false);
      console.log('checkAuth called');
      const token = await getAuthToken();
      console.log('Auth check - token:', token ? 'exists' : 'none');
      setIsLoggedIn(!!token);
      setAuthResolved(true);
    };
    checkAuth();
  }, [pathname])
);

  useEffect(() => {
    if (!authResolved) return;
    const onLoginPage = pathname === '/login';
    console.log('Routing check - authResolved:', authResolved, 'isLoggedIn:', isLoggedIn, 'pathname:', pathname, 'onLoginPage:', onLoginPage);
    if (!isLoggedIn && !onLoginPage) {
      console.log('Redirecting to login');
      router.replace('/login');
    } else if (isLoggedIn && onLoginPage) {
      console.log('Redirecting to tabs');
      router.replace('/(tabs)');
    }
  }, [authResolved, isLoggedIn, pathname, router]);

  if (!loaded || !authResolved) {
    // Async font loading only occurs in development.
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
