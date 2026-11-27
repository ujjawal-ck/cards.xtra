/**
 * CheckTubScreen — "Check your tub" (Figma check-tub/default 49:914, spec
 * §3.5). Intro + illustration · "Brands with a published check" as
 * accordions (numbered steps, "Open {brand}'s check", source line) · "No
 * published check yet" box listing the rest. We never say a product is fake
 * or genuine: the brand's own check, relayed.
 */
import React, { useState } from 'react';
import { View, ScrollView, Image, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Icon, Button } from '../atoms';
import { Header } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, iconSize, elevation, layout } from '../tokens';
import { catalogImages } from '../assets/images/catalog';
import { BRANDS } from '../data/catalog/brands';
import { formatDate } from '../lib/formatDate';
import { openUrl } from '../lib/openUrl';
import { play } from '../lib/haptics';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
const HERO_H = 160;

export function CheckTubScreen() {
  const navigation = useNavigation<Nav>();
  const [open, setOpen] = useState<string | null>(null);
  const withCheck = BRANDS.filter((b) => b.verifySteps.length > 0);
  const without = BRANDS.filter((b) => b.verifySteps.length === 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <Header leading="back" title="Check your tub" onLeadingPress={() => navigation.goBack()} />
        <ScrollView contentContainerStyle={{ padding: spacing[16], gap: spacing[16], paddingBottom: layout.bottomNavInset }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing[16],
              padding: spacing[16],
              borderRadius: radius.xl,
              backgroundColor: colors.promotional.skyBg,
            }}
          >
            <Text variant="body14Regular" color={colors.text.primary} style={{ flex: 1 }}>
              Pick your brand to see the check the brand itself publishes. We don’t test products, so we can’t tell you
              if a pack is authentic; the brand can.
            </Text>
            <Image
              source={catalogImages.toolCheckTub}
              style={{ width: HERO_H * 0.6, height: HERO_H * 0.6, borderRadius: radius.lg }}
              accessibilityIgnoresInvertColors
            />
          </View>

          <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
            Brands with a published check
          </Text>
          <View style={{ borderRadius: radius.xl, backgroundColor: colors.surface.default, ...elevation.light.sm }}>
            {withCheck.map((b, i) => {
              const expanded = open === b.id;
              return (
                <View
                  key={b.id}
                  style={i > 0 ? { borderTopWidth: 1, borderTopColor: colors.border.subtle3 } : undefined}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    onPress={() => {
                      play('filterSelect');
                      setOpen(expanded ? null : b.id);
                    }}
                    style={{ flexDirection: 'row', alignItems: 'center', padding: spacing[16], gap: spacing[12] }}
                  >
                    <Text variant="body16SemiBold" color={colors.text.primary} style={{ flex: 1 }}>
                      {b.name}
                    </Text>
                    <Icon
                      name="chevron-down"
                      size={iconSize[20]}
                      color={colors.icon.features}
                      style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}
                    />
                  </Pressable>
                  {expanded ? (
                    <View style={{ paddingHorizontal: spacing[16], paddingBottom: spacing[16], gap: spacing[12] }}>
                      {b.verifySteps.map((step, n) => (
                        <View key={step} style={{ flexDirection: 'row', gap: spacing[12] }}>
                          <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
                            {n + 1}
                          </Text>
                          <Text variant="body14Regular" color={colors.text.primary} style={{ flex: 1 }}>
                            {step}
                          </Text>
                        </View>
                      ))}
                      {b.verifyUrl ? (
                        <Button
                          label={`Open ${b.name}’s check`}
                          variant="outline"
                          tone="main"
                          size={44}
                          fullWidth
                          onPress={() => openUrl(b.verifyUrl)}
                        />
                      ) : null}
                      <Text variant="body12Regular" color={colors.text.secondary}>
                        Steps from {b.name}’s own page, checked on {formatDate(b.checkedOn)}.
                      </Text>
                      <Pressable
                        accessibilityRole="link"
                        onPress={() => navigation.navigate('Brand', { brandId: b.id })}
                        hitSlop={spacing[12]}
                      >
                        <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
                          Where to buy {b.name}
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>

          {without.length > 0 ? (
            <View style={{ padding: spacing[16], gap: spacing[6], borderRadius: radius.lg, backgroundColor: colors.surface.sunken }}>
              <Text variant="body16SemiBold" color={colors.text.primary}>
                No published check yet
              </Text>
              <Text variant="body14Regular" color={colors.text.secondary}>
                {without.map((b) => b.name).join(', ')}. Buy from the brand’s own store or an authorised seller.
              </Text>
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
