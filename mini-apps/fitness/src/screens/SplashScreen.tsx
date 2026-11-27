/**
 * SplashScreen — the GainKaro wordmark on the brand colour for a moment,
 * then Home (returning users) or Onboarding (first launch).
 */
import React, { useCallback, useEffect, useRef } from 'react';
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

const SPLASH_MS = 1400;
const Logo = logos.lightBig;

export function SplashScreen() {
  const navigation = useNavigation<Nav>();
  const { status } = useAuth();
  const doneRef = useRef(false);
  // Whether onboarding was already seen on this install. Login is optional,
  // so a returning guest goes straight to Home rather than onboarding again.
  const onboardedRef = useRef(false);
  useEffect(() => {
    loadOnboarded()
      .then((v) => {
        onboardedRef.current = v;
      })
      .catch(() => undefined);
  }, []);

  const goNext = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    navigation.replace(
      status === 'authenticated' || onboardedRef.current ? 'MainTabs' : 'Onboarding',
    );
  }, [navigation, status]);

  useEffect(() => {
    const t = setTimeout(goNext, SPLASH_MS);
    return () => clearTimeout(t);
  }, [goNext]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.action.primary.default,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <StatusBar style="light" />
      <Animated.View entering={FadeIn.duration(500)}>
        <Logo width={222} height={174} accessibilityLabel="GainKaro, powered by CashKaro" />
      </Animated.View>
    </View>
  );
}
