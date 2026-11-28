/**
 * ClickOutTransitionScreen — "Taking you to {store}" (Figma 66:4359, spec
 * §3.3). Shown after Shop & Earn: store logo, "Cashback tracking is on", the
 * offer line and a 1.2 s progress bar, then the tracked link opens and this
 * screen closes. Close (X) cancels and stays in GainKaro.
 *
 * If the phone can't open the link, the screen closes and the open-failed
 * dialog (Figma 81:7236) offers Try again; `clickout_blocked` is logged.
 */
import React, { useCallback, useEffect, useRef } from 'react';
import { View, Pressable, Image, Animated, Easing, BackHandler, AccessibilityInfo } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Icon, RemoteImage } from '../atoms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, iconSize, mediaSize, borderWidth } from '../tokens';
import { tryOpenUrl } from '../lib/openUrl';
import { dialog } from '../lib/dialog';
import { recordClickOut } from '../lib/clickOutStore';
import { analytics, Events } from '../analytics';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ClickOutTransition'>;
type Rt = RouteProp<RootStackParamList, 'ClickOutTransition'>;

const PROGRESS_MS = 1200;
const LOGO_W = 104;
const LOGO_H = 56;
const BAR_H = 4;

export function ClickOutTransitionScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const progress = useRef(new Animated.Value(0)).current;
  const cancelled = useRef(false);

  const open = useCallback(async () => {
    if (cancelled.current) return;
    const ok = await tryOpenUrl(params.url);
    if (ok) void recordClickOut(params.slug, params.name, Date.now(), params.logo);
    if (navigation.canGoBack()) navigation.goBack();
    if (!ok) {
      analytics.track(Events.CLICKOUT_BLOCKED, { reason: 'open_failed', item_id: params.slug });
      dialog.show({
        type: 'dual',
        media: 'error',
        haptic: 'warning',
        title: `Couldn’t open ${params.name}`,
        body: 'Your phone couldn’t open the store page. Try again. Cashback tracks only for orders placed after the page opens.',
        secondaryLabel: 'Not now',
        primaryLabel: 'Try again',
        onPrimary: () => {
          void tryOpenUrl(params.url).then((retry) => {
            if (!retry) analytics.track(Events.CLICKOUT_BLOCKED, { reason: 'open_failed', item_id: params.slug });
          });
        },
      });
    }
  }, [navigation, params]);

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(`Taking you to ${params.name}. Cashback tracking is on.`);
    // Back stays disabled while the bar runs; the X cancels.
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    Animated.timing(progress, {
      toValue: 1,
      duration: PROGRESS_MS,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) void open();
    });
    return () => sub.remove();
  }, [progress, open, params.name]);

  const cancel = () => {
    cancelled.current = true;
    progress.stopAnimation();
    navigation.goBack();
  };

  const width = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const logo = params.logo ? (
    <RemoteImage source={{ uri: params.logo }} style={{ width: LOGO_W, height: LOGO_H }} resizeMode="contain" />
  ) : (
    <Text variant="heading20SemiBold" color={colors.text.primary}>
      {params.name}
    </Text>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface.default }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={{ flex: 1 }}>
        <View style={{ height: spacing[48] + spacing[8], justifyContent: 'center', paddingHorizontal: spacing[16] }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel and stay in GainKaro"
            onPress={cancel}
            hitSlop={spacing[12]}
            style={{ alignSelf: 'flex-start' }}
          >
            <Icon name="close" size={iconSize[24]} color={colors.icon.actions} />
          </Pressable>
        </View>

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing[24], gap: spacing[16] }}>
          <View
            style={{
              padding: spacing[12],
              borderRadius: radius.lg,
              borderWidth: borderWidth.thin,
              borderColor: colors.border.subtle3,
            }}
          >
            {logo}
          </View>
          <Text variant="heading24Bold" color={colors.text.primary} align="center" accessibilityRole="header">
            Taking you to {params.name}
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing[6],
              paddingHorizontal: spacing[12],
              paddingVertical: spacing[6],
              borderRadius: radius.full,
              backgroundColor: colors.feedback.success.subtle,
            }}
          >
            <Icon name="check-circle-filled" size={iconSize[16]} color={colors.feedback.success.text} />
            <Text variant="body14SemiBold" color={colors.feedback.success.text}>
              Cashback tracking is on
            </Text>
          </View>
          <Text variant="body14Regular" color={colors.text.secondary} align="center">
            {params.offerLine ? `${params.offerLine}. ` : ''}Shop as usual. Your order shows as pending within 72 hours.
          </Text>
          <View
            style={{
              width: '100%',
              height: BAR_H,
              borderRadius: radius.full,
              backgroundColor: colors.surface.sunken,
              overflow: 'hidden',
              marginTop: spacing[16],
            }}
          >
            <Animated.View style={{ width, height: BAR_H, backgroundColor: colors.action.primary.default }} />
          </View>
          <Text variant="body12Regular" color={colors.text.secondary}>
            Redirecting to {params.name}
          </Text>
        </View>
        <View style={{ height: mediaSize[48] }} />
      </SafeAreaView>
    </View>
  );
}
