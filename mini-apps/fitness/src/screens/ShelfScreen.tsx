/**
 * ShelfScreen — the products on one shelf (a scraped search term) from the
 * product feed, each with the cashback its store pays (live CashKaro payload).
 * Sort and an "in stock" filter are sent to the feed; nothing is ranked or
 * invented locally. An empty shelf is an honest empty state.
 */
import React, { useMemo, useState } from 'react';
import { View, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, SkeletonBlock } from '../atoms';
import { FeedProductCard } from '../molecules/FeedProductCard';
import { Header, ScreenState } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, borderWidth, layout } from '../tokens';
import { useShelfProducts } from '../query/useProducts';
import { useFitnessStores } from '../query/useFitnessStores';
import { productCashback } from '../lib/productCashback';
import type { ProductFilters } from '../api/products';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Shelf'>;
type Rt = RouteProp<RootStackParamList, 'Shelf'>;

const SORTS: { id: NonNullable<ProductFilters['sort']> | undefined; label: string }[] = [
  { id: undefined, label: 'Relevance' },
  { id: 'price', label: 'Price: low to high' },
  { id: '-price', label: 'Price: high to low' },
  { id: '-discount_percent', label: 'Biggest discount' },
  { id: '-rating', label: 'Top rated' },
];

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        minHeight: layout.hitTarget,
        paddingHorizontal: spacing[16],
        justifyContent: 'center',
        borderRadius: radius.full,
        borderWidth: borderWidth.thin,
        borderColor: selected ? colors.action.primary.default : colors.border.default,
        backgroundColor: selected ? colors.cashback.subtle : colors.surface.default,
      }}
    >
      <Text variant="body14SemiBold" color={selected ? colors.cashback.text : colors.text.primary}>
        {label}
      </Text>
    </Pressable>
  );
}

export function ShelfScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const [sort, setSort] = useState<ProductFilters['sort']>(undefined);
  const [inStock, setInStock] = useState(false);
  const filters = useMemo<ProductFilters>(() => ({ sort, in_stock: inStock }), [sort, inStock]);
  const q = useShelfProducts(params.shelf, filters);
  const { data: stores } = useFitnessStores();
  const rows = useMemo(() => q.data?.pages.flatMap((p) => p.rows) ?? [], [q.data]);
  const total = q.data?.pages[0]?.total ?? 0;
  const title = params.label || params.shelf;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <Header leading="back" title={title} onLeadingPress={() => navigation.goBack()} />
        {q.isError ? (
          <ScreenState
            title="Couldn’t load products"
            body="Check your connection and try again."
            actionLabel="Try again"
            onAction={() => q.refetch()}
          />
        ) : q.isPending ? (
          <View style={{ padding: spacing[16], gap: spacing[12] }} accessibilityState={{ busy: true }}>
            {[0, 1, 2, 3].map((i) => (
              <SkeletonBlock key={i} width="100%" height={spacing[96]} radius={radius.xl} />
            ))}
          </View>
        ) : rows.length === 0 ? (
          <ScreenState
            title="No products here yet"
            body="We only show what the product feed has. This shelf has no products right now, so nothing is shown instead of a guess."
          />
        ) : (
          <FlatList
            data={rows}
            keyExtractor={(p) => p.id}
            contentContainerStyle={{ padding: spacing[16], gap: spacing[12], paddingBottom: layout.bottomNavInset }}
            onEndReachedThreshold={0.6}
            onEndReached={() => q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()}
            ListHeaderComponent={
              <View style={{ gap: spacing[8], paddingBottom: spacing[4] }}>
                <Text variant="body12Regular" color={colors.text.secondary}>
                  {total} products. Each price shows how old it is.
                </Text>
                {rows.every((r) => productCashback(r, stores).status === 'no-cashback') ? (
                  <Text variant="body12SemiBold" color={colors.text.secondary}>
                    CashKaro pays no cashback on the stores selling this shelf today. You can still view products and prices.
                  </Text>
                ) : null}
                <FlatList
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  data={SORTS}
                  keyExtractor={(s) => s.label}
                  contentContainerStyle={{ gap: spacing[8] }}
                  ListHeaderComponent={<Chip label="In stock" selected={inStock} onPress={() => setInStock(!inStock)} />}
                  ListHeaderComponentStyle={{ marginRight: spacing[8] }}
                  renderItem={({ item }) => <Chip label={item.label} selected={sort === item.id} onPress={() => setSort(item.id)} />}
                />
              </View>
            }
            renderItem={({ item }) => (
              <FeedProductCard
                product={item}
                cashback={productCashback(item, stores)}
                onPress={() => navigation.navigate('ProductPage', { id: item.id })}
              />
            )}
            ListFooterComponent={q.isFetchingNextPage ? <SkeletonBlock width="100%" height={spacing[96]} radius={radius.xl} /> : null}
          />
        )}
      </SafeAreaView>
    </View>
  );
}
