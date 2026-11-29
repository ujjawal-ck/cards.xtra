// App entry. Order matters:
//   1. gesture-handler import MUST be the first line (per CLAUDE.md).
//   2. Outfit fonts are loaded before anything renders (typography tokens
//      reference Outfit_400Regular … Outfit_800ExtraBold by name).
//   3. Provider order: GestureHandlerRootView -> SafeAreaProvider ->
//      BottomSheetModalProvider -> NavigationContainer. This is what
//      @gorhom/bottom-sheet v5 needs so bottom sheets work.
import 'react-native-gesture-handler';

import React from 'react';
import { View, AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  NavigationContainer,
} from '@react-navigation/native';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { QueryClientProvider, focusManager } from '@tanstack/react-query';
import { connectOnlineManager } from './src/lib/network';
import { OfflineBanner } from './src/molecules/OfflineBanner';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
} from '@expo-google-fonts/outfit';

import { colors } from './src/tokens';
import { queryClient } from './src/query/queryClient';
import { AuthProvider } from './src/auth/AuthContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { SheetBackHandler } from './src/navigation/SheetBackHandler';
import { DialogHost } from './src/organisms/DialogHost';
import { ToastHost } from './src/organisms/ToastHost';
import { navigationRef } from './src/navigation/navigationRef';
import { useWelcomeBack } from './src/lib/useWelcomeBack';
import { analytics, Events } from './src/analytics';
import { STAGE, PLATFORM, configProblems } from './src/config/env';
import { setHttpObserver } from './src/api/http/client';
import { createHttpMonitor } from './src/api/http/monitor';

// Super-props ride on EVERY event — set once, before anything is tracked.
analytics.setSuperProps({ platform: PLATFORM, stage: STAGE });

// Firebase (GA4 analytics, Crashlytics, Remote Config, push) is added once
// this app has its own Firebase project. Until then events go to the console
// sink only (see src/analytics). Nothing here may crash the app.

// Catch a misconfigured build (empty API host/key for this stage) at launch,
// not when a user first hits a broken screen.
const problems = configProblems();
if (problems.length) {
  console.warn(`[config] ${problems.join('; ')}`);
}

// Network monitor: one log line per API attempt in dev; in builds a
// Crashlytics breadcrumb per call, plus a GA4 `api_error` and (for server or
// network failures) a Crashlytics non-fatal when a call fails for good.
// Endpoints are route templates and text is redacted: no tokens, OTPs or
// mobile numbers leave the device.
{
  setHttpObserver(
    createHttpMonitor({
      log: __DEV__ ? (line) => console.log(line) : undefined,
      trackApiError: (params) => analytics.track(Events.API_ERROR, params),
    }),
  );
}


const LINKING = {
  prefixes: ['gainkaro://'],
  config: {
    screens: {
      Shelf: 'shelf/:shelf',
      ProductPage: 'product/:id',
      Brand: 'brand/:brandId',
      Store: 'store/:slug',
    },
  },
};

export default function App() {
  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
  });

  // Bridge React Native's AppState into React Query's focusManager so that
  // returning to the app from the background refetches the active queries
  // (refetchOnWindowFocus). Without this, RN has no "window focus" signal and
  // data would only refresh on a full restart. Per-screen re-entry is handled
  // separately by useRefetchOnFocus.
  // Pause queries while offline and refetch on reconnect (NetInfo → React Query).
  React.useEffect(() => {
    connectOnlineManager();
  }, []);

  React.useEffect(() => {
    const sub = AppState.addEventListener('change', (status) => {
      focusManager.setFocused(status === 'active');
    });
    return () => sub.remove();
  }, []);

  // Navigation ref drives automatic screen_view tracking — one hook covers
  // every screen in the app, no per-screen wiring needed.
  const navRef = navigationRef;
  // "Shopped on {store}?" when the user returns after a Shop & Earn (P1-05).
  useWelcomeBack();
  const currentRouteName = React.useRef(undefined);

  const handleReady = React.useCallback(() => {
    analytics.track(Events.APP_OPEN);
    const route = navRef.getCurrentRoute();
    if (route) {
      currentRouteName.current = route.name;
      analytics.track(Events.SCREEN_VIEW, {
        screen_name: route.name,
        screen_class: route.name,
      });
    }
  }, [navRef]);

  const handleStateChange = React.useCallback(() => {
    const route = navRef.getCurrentRoute();
    const next = route?.name;
    if (next && next !== currentRouteName.current) {
      currentRouteName.current = next;
      analytics.track(Events.SCREEN_VIEW, {
        screen_name: next,
        screen_class: next,
      });
    }
  }, [navRef]);

  // Loading guard — keep the screen on the brand background until Outfit is
  // ready, so we never show a flash of system-font text.
  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background.default }} />
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SafeAreaProvider>
            <BottomSheetModalProvider>
              <NavigationContainer
                ref={navRef}
                // gainkaro://… opens a screen directly: the way notification taps
                // (and links from CashKaro) will land, and a handle for testing.
                linking={LINKING}
                onReady={handleReady}
                onStateChange={handleStateChange}
              >
                <StatusBar style="dark" />
                <RootNavigator />
                {/* Android Back closes an open bottom sheet first. */}
                <SheetBackHandler />
              </NavigationContainer>
              <OfflineBanner />
              {/* The in-app Dialog (replaces native alerts, spec §2.1). */}
              <ToastHost />
              <DialogHost />
            </BottomSheetModalProvider>
          </SafeAreaProvider>
        </AuthProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
