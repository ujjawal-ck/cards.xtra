/**
 * CheckTubScreen — brands and how each one says to check a pack is
 * authentic. We only relay the brand's own method; we never judge a product.
 */
import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Icon } from '../atoms';
import { Header } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, borderWidth } from '../tokens';
import { BRANDS } from '../data/catalog/brands';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'CheckTub'>;

export function CheckTubScreen() {
  const navigation = useNavigation<Nav>();
  const withGuide = BRANDS.filter((b) => b.verifySteps.length > 0);
  const without = BRANDS.filter((b) => b.verifySteps.length === 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.default }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1 }}>
        <Header leading="back" title="Check your tub" onLeadingPress={() => navigation.goBack()} />
        <ScrollView contentContainerStyle={{ padding: spacing[16], gap: spacing[12] }}>
          <Text variant="body14Regular" color={colors.text.secondary}>
            Pick your brand to see the check the brand itself publishes. We don’t test products, so we
            can’t tell you if a pack is genuine; the brand can.
          </Text>
          {withGuide.map((b) => (
            <Pressable
              key={b.id}
              accessibilityRole="button"
              accessibilityLabel={`${b.name}, how to check`}
              onPress={() => navigation.navigate('Brand', { brandId: b.id })}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                padding: spacing[16],
                gap: spacing[12],
                borderRadius: radius.lg,
                borderWidth: borderWidth.thin,
                borderColor: colors.border.subtle3,
                backgroundColor: pressed ? colors.surface.sunken : colors.surface.default,
              })}
            >
              <Icon name="check-circle-outline" size={20} color={colors.action.primary.default} />
              <Text variant="body16Medium" color={colors.text.primary} style={{ flex: 1 }}>
                {b.name}
              </Text>
              <Icon name="chevron-right" size={20} color={colors.text.tertiary} />
            </Pressable>
          ))}
          {without.length > 0 ? (
            <View style={{ gap: spacing[4], paddingTop: spacing[8] }}>
              <Text variant="body14SemiBold" color={colors.text.primary}>
                No published check yet
              </Text>
              <Text variant="body14Regular" color={colors.text.secondary}>
                {without.map((b) => b.name).join(', ')}. Buy from the brand’s own store or an authorised
                seller.
              </Text>
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
