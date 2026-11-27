/**
 * HomeScreen — the Deals tab.
 *
 * Live fitness stores from CashKaro grouped by kind, the two tools, and a
 * brand row into "Where to buy". Rates come only from the API; a store the
 * API doesn't return (or returns at 0%) simply isn't shown.
 */
import React, { useMemo } from 'react';
import { View, ScrollView, Pressable, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Icon, Chip } from '../atoms';
import type { IconName } from '../atoms';
import { StoreTile } from '../molecules';
import { ScreenState } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { useFloatingNavClearance } from '../navigation/floatingNav';
import { colors, spacing, radius, borderWidth } from '../tokens';
import { logos } from '../assets/logos';
import { useFitnessStores } from '../query/useFitnessStores';
import { sortByRate, type FitnessStore } from '../api/fitnessStoresMapper';
import { STORE_KINDS, STORE_KIND_LABEL } from '../data/fitnessStores';
import { BRANDS } from '../data/catalog/brands';
import { analytics, Events } from '../analytics';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const Logo = logos.darkSmall;

function ToolCard({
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
        flex: 1,
        borderRadius: radius.xl,
        padding: spacing[16],
        gap: spacing[8],
        backgroundColor: pressed ? colors.action.primary.subtle : colors.background.emphasis,
        borderWidth: borderWidth.thin,
        borderColor: colors.action.primary.border,
      })}
    >
      <Icon name={icon} size={24} color={colors.action.primary.default} />
      <Text variant="body16SemiBold" color={colors.text.primary}>
        {title}
      </Text>
      <Text variant="body12Regular" color={colors.text.secondary}>
        {body}
      </Text>
    </Pressable>
  );
}

function StoreGrid({ stores, onPress }: { stores: FitnessStore[]; onPress: (s: FitnessStore) => void }) {
  const rows: FitnessStore[][] = [];
  for (let i = 0; i < stores.length; i += 2) rows.push(stores.slice(i, i + 2));
  return (
    <View style={{ gap: spacing[12] }}>
      {rows.map((row) => (
        <View key={row.map((s) => s.slug).join('|')} style={{ flexDirection: 'row', gap: spacing[12] }}>
          {row.map((s) => (
            <StoreTile key={s.slug} store={s} onPress={() => onPress(s)} />
          ))}
          {row.length === 1 ? <View style={{ flex: 1 }} /> : null}
        </View>
      ))}
    </View>
  );
}

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const bottomClearance = useFloatingNavClearance();
  const { data: stores, isLoading, isError, refetch, isRefetching } = useFitnessStores();

  const byKind = useMemo(() => {
    const sorted = sortByRate(stores ?? []);
    return STORE_KINDS.map((kind) => ({ kind, stores: sorted.filter((s) => s.kind === kind) })).filter(
      (g) => g.stores.length > 0,
    );
  }, [stores]);

  const openStore = (s: FitnessStore) => {
    analytics.track(Events.SELECT_CONTENT, { content_type: 'store', item_id: s.slug });
    navigation.navigate('Store', { slug: s.slug });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.default }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: bottomClearance, gap: spacing[24] }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => refetch()}
              tintColor={colors.action.primary.default}
              colors={[colors.action.primary.default]}
            />
          }
        >
          {/* Brand + promise */}
          <View style={{ paddingHorizontal: spacing[16], paddingTop: spacing[8], gap: spacing[12] }}>
            <Logo width={114} height={56} accessibilityLabel="GainKaro, powered by CashKaro" />
            <Text variant="heading24Bold" color={colors.text.primary}>
              Cashback on your protein, creatine and vitamins
            </Text>
            <Text variant="body14Regular" color={colors.text.secondary}>
              See which store pays cashback, what your protein costs per gram, and how to check your tub.
            </Text>
          </View>

          {/* Tools */}
          <View style={{ flexDirection: 'row', gap: spacing[12], paddingHorizontal: spacing[16] }}>
            <ToolCard
              icon="feat-savings-outline"
              title="Protein ₹ per gram"
              body="Compare tubs by the price you see"
              onPress={() => navigation.navigate('ProteinCalculator')}
            />
            <ToolCard
              icon="check-circle-outline"
              title="Check your tub"
              body="Each brand's own authenticity check"
              onPress={() => navigation.navigate('CheckTub')}
            />
          </View>

          {/* Brands */}
          {BRANDS.length > 0 ? (
            <View style={{ gap: spacing[12] }}>
              <Text
                variant="body16SemiBold"
                color={colors.text.primary}
                style={{ paddingHorizontal: spacing[16] }}
              >
                Where to buy your brand
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: spacing[16], gap: spacing[8] }}
              >
                {BRANDS.map((b) => (
                  <Chip
                    key={b.id}
                    label={b.name}
                    size={32}
                    onPress={() => navigation.navigate('Brand', { brandId: b.id })}
                  />
                ))}
              </ScrollView>
            </View>
          ) : null}

          {/* Stores */}
          {isLoading ? (
            <View style={{ paddingVertical: spacing[48], alignItems: 'center' }}>
              <ActivityIndicator color={colors.action.primary.default} />
            </View>
          ) : isError ? (
            <ScreenState
              title="Couldn’t load stores"
              body="Check your connection and try again."
              actionLabel="Try again"
              onAction={() => refetch()}
            />
          ) : byKind.length === 0 ? (
            <ScreenState
              title="No fitness stores right now"
              body="CashKaro isn’t showing cashback on fitness stores at the moment. Pull down to check again."
            />
          ) : (
            byKind.map((group) => (
              <View key={group.kind} style={{ paddingHorizontal: spacing[16], gap: spacing[12] }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text variant="body16SemiBold" color={colors.text.primary}>
                    {STORE_KIND_LABEL[group.kind]}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`See all ${STORE_KIND_LABEL[group.kind]}`}
                    hitSlop={spacing[8]}
                    onPress={() => navigation.navigate('AllStores', { kind: group.kind })}
                  >
                    <Text variant="body14Medium" color={colors.text.link}>
                      See all
                    </Text>
                  </Pressable>
                </View>
                <StoreGrid stores={group.stores.slice(0, 4)} onPress={openStore} />
              </View>
            ))
          )}

          <Text
            variant="body12Regular"
            color={colors.text.tertiary}
            style={{ paddingHorizontal: spacing[16] }}
          >
            Rates are live from CashKaro and can change. Cashback is confirmed by the store after the
            return period.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
