/**
 * AllStoresScreen — "Fitness stores" (Figma all-stores 67:5731 / 67:5863 /
 * 67:5981 / 67:6044 / 67:6098, spec §3.3). Kind chips · intro or count line
 * · 2-column StoreTile grid (highest rate first, Shop & Earn per tile) ·
 * footnote. Loading shows tile skeletons; never "no stores" while loading.
 */
import React, { useMemo, useState } from 'react';
import { View, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Chip, Text, SkeletonBlock } from '../atoms';
import { StoreTile } from '../molecules';
import { Header, ScreenState } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, layout } from '../tokens';
import { useFitnessStores } from '../query/useFitnessStores';
import { sortByRate, type FitnessStore } from '../api/fitnessStoresMapper';
import { STORE_KINDS, STORE_KIND_LABEL, type StoreKind } from '../data/fitnessStores';
import { useClickOut } from '../lib/useClickOut';
import { useIsOffline } from '../lib/network';
import { play } from '../lib/haptics';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'AllStores'>;
type Rt = RouteProp<RootStackParamList, 'AllStores'>;

const TILE_SKELETON_H = 180;

export function AllStoresScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const offline = useIsOffline();
  const initial = STORE_KINDS.includes(params?.kind as StoreKind) ? (params?.kind as StoreKind) : null;
  const [kind, setKind] = useState<StoreKind | null>(initial);
  const { data, isPending, isError, fetchStatus, refetch, isRefetching } = useFitnessStores();
  const { openClickOut, clickOutSheets } = useClickOut();

  const stores = useMemo(() => sortByRate((data ?? []).filter((s) => !kind || s.kind === kind)), [data, kind]);
  const loading = !data && isPending && fetchStatus === 'fetching';
  const failed = !data && (isError || fetchStatus === 'paused');

  const rows: FitnessStore[][] = [];
  for (let i = 0; i < stores.length; i += 2) rows.push(stores.slice(i, i + 2));

  const shop = (s: FitnessStore) =>
    void openClickOut({
      kind: 'store',
      url: s.cashbackUrl,
      slug: s.slug,
      name: s.name,
      logo: s.logo,
      offerLine: `${s.upTo ? 'Up to' : 'Flat'} ${s.rateText} cashback on ${s.name}`,
      rateLabel: s.upTo ? `up to ${s.rateText}` : s.rateText,
    });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1 }}>
        <Header leading="back" title="Fitness stores" onLeadingPress={() => navigation.goBack()} />
        <View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            accessibilityRole="radiogroup"
            contentContainerStyle={{ paddingHorizontal: spacing[16], paddingVertical: spacing[12], gap: spacing[8] }}
          >
            <Chip
              label="All"
              size={32}
              state={kind === null ? 'selected' : 'default'}
              onPress={() => {
                play('filterSelect');
                setKind(null);
              }}
            />
            {STORE_KINDS.map((k) => (
              <Chip
                key={k}
                label={STORE_KIND_LABEL[k]}
                size={32}
                state={kind === k ? 'selected' : 'default'}
                onPress={() => {
                  play('filterSelect');
                  setKind(k);
                }}
              />
            ))}
          </ScrollView>
        </View>

        {failed ? (
          <ScreenState
            title={offline ? 'You’re offline' : 'Couldn’t load stores'}
            body={offline ? 'Connect to see live cashback rates.' : 'Check your connection and try again.'}
            actionLabel="Try again"
            onAction={() => refetch()}
          />
        ) : !loading && stores.length === 0 ? (
          <ScreenState
            title="No stores here right now"
            body="Try another filter."
            actionLabel="Clear filters"
            onAction={() => setKind(null)}
          />
        ) : (
          <ScrollView
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={() => refetch()}
                tintColor={colors.action.primary.default}
                colors={[colors.action.primary.default]}
              />
            }
            contentContainerStyle={{ paddingHorizontal: spacing[16], gap: spacing[12], paddingBottom: spacing[24] }}
          >
            <Text variant="body12Regular" color={colors.text.secondary}>
              {kind
                ? `${STORE_KIND_LABEL[kind]} · ${stores.length} ${stores.length === 1 ? 'store' : 'stores'}`
                : 'Stores that pay cashback on fitness buys. Tap a store to see its rates and terms.'}
            </Text>
            {loading
              ? [0, 1, 2].map((r) => (
                  <View key={r} style={{ flexDirection: 'row', gap: spacing[12] }}>
                    <View style={{ flex: 1 }}>
                      <SkeletonBlock width="100%" height={TILE_SKELETON_H} radius={radius.lg} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <SkeletonBlock width="100%" height={TILE_SKELETON_H} radius={radius.lg} />
                    </View>
                  </View>
                ))
              : rows.map((row) => (
                  <View key={row.map((s) => s.slug).join('|')} style={{ flexDirection: 'row', gap: spacing[12] }}>
                    {row.map((s) => (
                      <StoreTile
                        key={s.slug}
                        store={s}
                        onPress={() => navigation.navigate('Store', { slug: s.slug })}
                        onShopAndEarn={s.cashbackUrl ? () => shop(s) : undefined}
                      />
                    ))}
                    {row.length === 1 ? <View style={{ flex: 1 }} /> : null}
                  </View>
                ))}
            <Text variant="body12Regular" color={colors.text.secondary}>
              Live rates come from CashKaro and can change; stores paying 0% are hidden. Stores that sell many brands may
              pay a different rate per brand.
            </Text>
          </ScrollView>
        )}
      </SafeAreaView>
      {clickOutSheets}
    </View>
  );
}
