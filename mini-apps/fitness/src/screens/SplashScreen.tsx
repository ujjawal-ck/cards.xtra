/**
 * SplashScreen — the GainKaro wordmark on Saffron (Figma 45:348) while the
 * session restores, then Home (returning users) or Onboarding (first launch).
 *
 * P2-10: no fixed wait. It leaves as soon as auth has restored and the
 * "onboarded" flag is read. Dark wordmark and status-bar icons on Saffron
 * (white fails contrast, decision F9).
 */
import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';

import { colors } from '../tokens';
import { logos } from '../assets/logos';
import { useAuth } from '../auth/AuthContext';
import { loadOnboarded } from '../auth/tokenStore';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Splash'>;

const Logo = logos.darkBig;
/** Wordmark size (component spec). */
const LOGO_W = 222;
const LOGO_H = 174;

export function SplashScreen() {
  const navigation = useNavigation<Nav>();
  const { status } = useAuth();
  const doneRef = useRef(false);
  // Whether onboarding was already seen on this install. Login is optional,
  // so a returning guest goes straight to Home rather than onboarding again.
  const [onboarded, setOnboarded] = useState<boolean | null>(null);
  useEffect(() => {
    loadOnboarded()
      .then(setOnboarded)
      .catch(() => setOnboarded(false));
  }, []);

  useEffect(() => {
    if (doneRef.current || status === 'loading' || onboarded === null) return;
    doneRef.current = true;
    navigation.replace(status === 'authenticated' || onboarded ? 'MainTabs' : 'Onboarding');
  }, [navigation, status, onboarded]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.action.primary.default,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <StatusBar style="dark" />
      <Animated.View entering={FadeIn.duration(300)}>
        <Logo width={LOGO_W} height={LOGO_H} accessibilityLabel="GainKaro, powered by CashKaro" />
      </Animated.View>
    </View>
  );
}
