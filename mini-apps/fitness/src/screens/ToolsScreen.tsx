/**
 * ToolsScreen — the Tools tab: protein price-per-gram and "Check your tub".
 */
import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Icon } from '../atoms';
import type { IconName } from '../atoms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { useFloatingNavClearance } from '../navigation/floatingNav';
import { colors, spacing, radius, borderWidth } from '../tokens';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function ToolRow({
  icon,
  title,
  body,
  onPress,
}: {
  icon: IconName;
  title: string;
  body: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${body}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing[16],
        padding: spacing[16],
        borderRadius: radius.xl,
        borderWidth: borderWidth.thin,
        borderColor: colors.border.subtle3,
        backgroundColor: pressed ? colors.surface.sunken : colors.surface.default,
      })}
    >
      <View
        style={{
          width: spacing[48],
          height: spacing[48],
          borderRadius: radius.full,
          backgroundColor: colors.background.emphasis,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size={24} color={colors.action.primary.default} />
      </View>
      <View style={{ flex: 1, gap: spacing[4] }}>
        <Text variant="body16SemiBold" color={colors.text.primary}>
          {title}
        </Text>
        <Text variant="body14Regular" color={colors.text.secondary}>
          {body}
        </Text>
      </View>
      <Icon name="chevron-right" size={20} color={colors.text.tertiary} />
    </Pressable>
  );
}

export function ToolsScreen() {
  const navigation = useNavigation<Nav>();
  const bottomClearance = useFloatingNavClearance();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background.default }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: spacing[16], gap: spacing[16], paddingBottom: bottomClearance }}>
          <View style={{ gap: spacing[4], paddingVertical: spacing[8] }}>
            <Text variant="heading24Bold" color={colors.text.primary}>
              Tools
            </Text>
            <Text variant="body14Regular" color={colors.text.secondary}>
              Buy smarter before you tap Shop & Earn.
            </Text>
          </View>
          <ToolRow
            icon="feat-savings-outline"
            title="Protein ₹ per gram"
            body="Type the price you see. We work out the cost per gram of protein from the label."
            onPress={() => navigation.navigate('ProteinCalculator')}
          />
          <ToolRow
            icon="check-circle-outline"
            title="Check your tub"
            body="How each brand tells you to check a pack is authentic."
            onPress={() => navigation.navigate('CheckTub')}
          />
          <ToolRow
            icon="cart-outline"
            title="All fitness stores"
            body="Every store with live cashback, highest rate first."
            onPress={() => navigation.navigate('AllStores')}
          />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
