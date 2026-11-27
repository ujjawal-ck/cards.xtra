/**
 * GetHelpScreen — "Get help" (Figma help/landing 45:15840, spec §3.9,
 * P2-07). "We're here to help" · 6 common questions as accordions (one open
 * at a time) · "How GainKaro works" · "Still need help?" with "Email us"
 * (prefilled with app version, and the order ID when opened from an order).
 * No phone dialer: help is FAQs + email.
 */
import React, { useState } from 'react';
import { View, ScrollView, Pressable, Image, LayoutAnimation } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Icon, Button } from '../atoms';
import { Header } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, iconSize, elevation, mediaSize, borderWidth } from '../tokens';
import { stateArt } from '../assets/images/states';
import { SUPPORT_EMAIL } from '../config/support';
import { dialog } from '../lib/dialog';
import { emailSupport } from '../lib/support';
import { play } from '../lib/haptics';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Rt = RouteProp<RootStackParamList, 'GetHelp'>;

const FAQS: { q: string; a: string }[] = [
  {
    q: 'When does my cashback track?',
    a: 'Your order shows as pending within 72 hours of shopping through Shop & Earn. Finish the order in the same browser tab.',
  },
  {
    q: 'Why is my cashback pending?',
    a: 'Stores confirm cashback after their return period. Each pending order shows its expected date in My orders.',
  },
  {
    q: 'How do I withdraw?',
    a: 'Go to Earnings and tap Withdraw. Cashback goes to UPI or a gift card, rewards to a gift card. Usually paid within 72 hours.',
  },
  { q: 'What is the minimum withdrawal?', a: '₹250 of confirmed cashback and rewards together.' },
  {
    q: 'My order didn’t track. What now?',
    a: 'If it’s been 72 hours, raise a missing cashback claim from Earnings. We reply within 8 to 10 working days.',
  },
  { q: 'I can’t log in', a: 'Check your mobile number and use the latest OTP. Still stuck? Email us below.' },
];

const HOW_IT_WORKS: [string, string][] = [
  ['Tap Shop & Earn and buy on the store’s website as usual', ''],
  ['Your order shows as pending once the store reports it', 'Usually within 72 hours'],
  ['The store confirms your cashback after its return period', 'Each store page shows how long this takes'],
  ['Withdraw confirmed cashback to UPI or an Amazon or Flipkart gift card', 'From the Earnings tab'],
];

export function GetHelpScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const orderId = params?.orderId;
  const [open, setOpen] = useState<number | null>(0);

  const showHowItWorks = () =>
    dialog.show({
      type: 'single',
      haptic: 'light',
      title: 'How GainKaro works',
      content: (
        <View style={{ gap: spacing[12] }}>
          {HOW_IT_WORKS.map(([t, sub], i) => (
            <View key={t} style={{ flexDirection: 'row', gap: spacing[12] }}>
              <View
                style={{
                  width: spacing[24],
                  height: spacing[24],
                  borderRadius: radius.full,
                  backgroundColor: colors.background.emphasis,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text variant="body12SemiBold" color={colors.action.tertiary.text}>
                  {i + 1}
                </Text>
              </View>
              <View style={{ flex: 1, gap: spacing[2] }}>
                <Text variant="body14SemiBold" color={colors.text.primary}>
                  {t}
                </Text>
                {sub ? (
                  <Text variant="body12Regular" color={colors.text.secondary}>
                    {sub}
                  </Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      ),
      primaryLabel: 'Got it',
    });

  const email = () =>
    void emailSupport({ orderId }).then((ok) => {
      if (!ok) {
        dialog.show({
          type: 'single',
          media: 'error',
          title: 'Couldn’t open your email app',
          body: `Email ${SUPPORT_EMAIL} and we’ll help.`,
          primaryLabel: 'Got it',
        });
      }
    });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1 }}>
        <Header leading="back" title={orderId ? 'Help with this order' : 'Get help'} onLeadingPress={() => navigation.goBack()} />
        <ScrollView contentContainerStyle={{ padding: spacing[16], gap: spacing[16], paddingBottom: spacing[24] }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing[16],
              padding: spacing[16],
              borderRadius: radius.xl,
              backgroundColor: colors.background.emphasis,
            }}
          >
            <View style={{ flex: 1, gap: spacing[4] }}>
              <Text variant="heading22Bold" color={colors.text.primary} accessibilityRole="header">
                We’re here to help
              </Text>
              <Text variant="body14Regular" color={colors.text.secondary}>
                {orderId ? `About order ${orderId}. Start with the answers below.` : 'Most answers are right here.'}
              </Text>
            </View>
            <Image source={stateArt.empty} style={{ width: mediaSize[64], height: mediaSize[64] }} resizeMode="contain" />
          </View>

          <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
            Common questions
          </Text>
          <View style={{ borderRadius: radius.xl, backgroundColor: colors.surface.default, ...elevation.light.sm }}>
            {FAQS.map((f, i) => {
              const expanded = open === i;
              return (
                <View key={f.q} style={i > 0 ? { borderTopWidth: borderWidth.thin, borderTopColor: colors.border.default } : undefined}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    onPress={() => {
                      play('filterSelect');
                      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                      setOpen(expanded ? null : i);
                    }}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[12], padding: spacing[16] }}
                  >
                    <Text variant="body16Medium" color={colors.text.primary} style={{ flex: 1 }}>
                      {f.q}
                    </Text>
                    <Icon
                      name="chevron-down"
                      size={iconSize[20]}
                      color={colors.icon.features}
                      style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}
                    />
                  </Pressable>
                  {expanded ? (
                    <Text
                      variant="body14Regular"
                      color={colors.text.secondary}
                      style={{ paddingHorizontal: spacing[16], paddingBottom: spacing[16] }}
                    >
                      {f.a}
                    </Text>
                  ) : null}
                </View>
              );
            })}
          </View>

          <Pressable accessibilityRole="link" onPress={showHowItWorks} hitSlop={spacing[12]}>
            <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
              How GainKaro works
            </Text>
          </Pressable>

          <View style={{ padding: spacing[16], gap: spacing[12], borderRadius: radius.lg, backgroundColor: colors.background.emphasis }}>
            <Text variant="body16SemiBold" color={colors.text.primary}>
              Still need help?
            </Text>
            <Text variant="body14Regular" color={colors.text.secondary}>
              Email {SUPPORT_EMAIL}. We add your app version so we can help faster.
            </Text>
            <Button label="Email us" variant="solid" tone="main" size={44} fullWidth onPress={email} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
