/**
 * AllStoresScreen — every live fitness store, filterable by kind, highest
 * rate first.
 */
import React, { useMemo, useState } from 'react';
import { View, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Chip } from '../atoms';
import { StoreTile } from '../molecules';
import { Header, ScreenState } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing } from '../tokens';
import { useFitnessStores } from '../query/useFitnessStores';
import { sortByRate } from '../api/fitnessStoresMapper';
import { STORE_KINDS, STORE_KIND_LABEL, type StoreKind } from '../data/fitnessStores';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'AllStores'>;
type Rt = RouteProp<RootStackParamList, 'AllStores'>;

export function AllStoresScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const initial = STORE_KINDS.includes(params?.kind as StoreKind) ? (params?.kind as StoreKind) : null;
  const [kind, setKind] = useState<StoreKind | null>(initial);
  const { data, isLoading, isError, refetch } = useFitnessStores();

  const stores = useMemo(
    () => sortByRate((data ?? []).filter((s) => !kind || s.kind === kind)),
    [data, kind],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.default }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1 }}>
        <Header leading="back" title="Fitness stores" onLeadingPress={() => navigation.goBack()} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }}
          contentContainerStyle={{ paddingHorizontal: spacing[16], paddingVertical: spacing[12], gap: spacing[8] }}
        >
          <Chip label="All" size={32} state={kind === null ? 'selected' : 'default'} onPress={() => setKind(null)} />
          {STORE_KINDS.map((k) => (
            <Chip
              key={k}
              label={STORE_KIND_LABEL[k]}
              size={32}
              state={kind === k ? 'selected' : 'default'}
              onPress={() => setKind(k)}
            />
          ))}
        </ScrollView>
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
        ) : stores.length === 0 ? (
          <ScreenState title="No stores here right now" body="Try another filter." />
        ) : (
          <ScrollView contentContainerStyle={{ padding: spacing[16], gap: spacing[12] }}>
            {stores.map((s) => (
              <StoreTile
                key={s.slug}
                store={s}
                onPress={() => navigation.navigate('Store', { slug: s.slug })}
              />
            ))}
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}
