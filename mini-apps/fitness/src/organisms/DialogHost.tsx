/**
 * DialogHost — renders the in-app Dialog (Figma component set 61:7264:
 * Single 61:7165 · Dual 61:7197 · Destructive 61:7229; spec §2.1).
 * Mounted once in App.js; shown with `dialog.show(...)` (lib/dialog.ts).
 *
 * Anatomy: bottom sheet on surface.default, top radius 2xl, drag handle, no
 * close X · optional 64 dp media · title (heading20SemiBold) · body
 * (body14Regular, text.secondary) · optional content · buttons: Single = one
 * Saffron button; Dual = Outline (left) + Saffron (right); Destructive =
 * Outline + red. Scrim 60 %. Slides up 280 ms ease-out; fade only with
 * Reduce Motion. Android Back / scrim tap = the secondary action (or close).
 */
import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Pressable, Image, Animated, Easing, AccessibilityInfo } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text, Button, Icon } from '../atoms';
import { colors, spacing, radius, iconSize, mediaSize } from '../tokens';
import { stateArt } from '../assets/images/states';
import { dialog, type DialogOptions } from '../lib/dialog';
import { triggerHaptic } from '../lib/haptics';

const SLIDE_MS = 280;
const SLIDE_FROM = 400;
/** Drag handle (Figma 44 × 4). */
const HANDLE_W = 44;
const HANDLE_H = 4;

export function DialogHost() {
  const [options, setOptions] = useState<DialogOptions | null>(null);
  const insets = useSafeAreaInsets();
  const slide = useRef(new Animated.Value(SLIDE_FROM)).current;
  const reduceMotion = useRef(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        reduceMotion.current = v;
      })
      .catch(() => undefined);
    return dialog.subscribe(setOptions);
  }, []);

  useEffect(() => {
    if (!options) return;
    slide.setValue(reduceMotion.current ? 0 : SLIDE_FROM);
    Animated.timing(slide, {
      toValue: 0,
      duration: reduceMotion.current ? 0 : SLIDE_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    const kind =
      options.haptic ?? (options.media === 'error' || options.media === 'connection' || options.media === 'alert'
        ? 'warning'
        : options.media === 'success'
          ? 'success'
          : 'light');
    if (kind !== 'none') triggerHaptic(kind);
  }, [options, slide]);

  if (!options) return null;

  const dismissible = options.dismissible ?? true;
  const close = (fn?: () => void) => {
    dialog.hide();
    fn?.();
  };
  const onBackdrop = () => {
    if (!dismissible) return;
    close(options.type === 'single' ? undefined : options.onSecondary);
  };
  const destructive = options.type === 'destructive';
  const hasSecondary = options.type !== 'single' && !!options.secondaryLabel;

  return (
    <Modal transparent visible animationType="fade" statusBarTranslucent onRequestClose={onBackdrop}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close"
        onPress={onBackdrop}
        style={{ flex: 1, backgroundColor: colors.scrim }}
      />
      <Animated.View
        accessibilityViewIsModal
        accessibilityRole="alert"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          transform: [{ translateY: slide }],
          backgroundColor: colors.surface.default,
          borderTopLeftRadius: radius['2xl'],
          borderTopRightRadius: radius['2xl'],
          paddingHorizontal: spacing[16],
          paddingTop: spacing[8],
          paddingBottom: insets.bottom + spacing[16],
          gap: spacing[16],
        }}
      >
        <View
          style={{
            alignSelf: 'center',
            width: HANDLE_W,
            height: HANDLE_H,
            borderRadius: radius.full,
            backgroundColor: colors.border.default,
          }}
        />
        <View style={{ gap: spacing[8], paddingTop: spacing[8] }}>
          {options.media === 'alert' ? (
            <View
              style={{
                width: mediaSize[64],
                height: mediaSize[64],
                borderRadius: radius.full,
                backgroundColor: colors.feedback.warning.subtle,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="desc-exclamation" size={iconSize[32]} color={colors.feedback.warning.text} />
            </View>
          ) : options.media ? (
            <Image
              source={stateArt[options.media]}
              style={{ width: mediaSize[64], height: mediaSize[64] }}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
          ) : null}
          <Text variant="heading20SemiBold" color={colors.text.primary} accessibilityRole="header">
            {options.title}
          </Text>
          {options.body ? (
            <Text variant="body14Regular" color={colors.text.secondary}>
              {options.body}
            </Text>
          ) : null}
        </View>
        {options.content}
        <View style={{ flexDirection: 'row', gap: spacing[8] }}>
          {hasSecondary ? (
            <Button
              label={options.secondaryLabel!}
              variant="outline"
              tone="main"
              size={52}
              style={{ flex: 1 }}
              onPress={() => close(options.onSecondary)}
            />
          ) : null}
          <Button
            label={options.primaryLabel}
            variant={destructive ? 'destructive' : 'solid'}
            tone="main"
            size={52}
            style={{ flex: 1 }}
            onPress={() => close(options.onPrimary)}
          />
        </View>
      </Animated.View>
    </Modal>
  );
}
