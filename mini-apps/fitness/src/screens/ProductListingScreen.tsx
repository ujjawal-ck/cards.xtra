/**
 * ProductListingScreen — products in a category (Figma listing 45:14457 /
 * 45:14734 / 45:15989 / 45:16058, spec §3.2).
 *
 * Header "{category}" · category chips · tag chips (Veg, Lactose-free,
 * Budget, Premium; multi-select, only tags that have products) · count +
 * Sort · 2-column grid · footnote.
 *
 * Default sort is highest cashback first (C3: the app has no prices).
 * "₹ per gram" sorts only products whose price the user typed this session;
 * the rest follow alphabetically. Rates loading → cards show the shimmer
 * slot; rates failed → an inline message, products stay.
 */
import React, { useMemo, useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Chip, Icon } from '../atoms';
import { ProductCard, InlineMessage } from '../molecules';
import { Header, ScreenState } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, iconSize, layout } from '../tokens';
import { PRODUCTS } from '../data/catalog/products';
import { BRANDS } from '../data/catalog/brands';
import type { Product, ProductTag, ProductType } from '../data/catalog/types';
import { useFitnessStores } from '../query/useFitnessStores';
import { topRateForBrand } from '../lib/catalogRates';
import { priceBreakdown, formatPerGram } from '../lib/pricePerGram';
import { useTypedPrices } from '../lib/typedPrices';
import { dialog } from '../lib/dialog';
import { play } from '../lib/haptics';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ProductListing'>;
type Rt = RouteProp<RootStackParamList, 'ProductListing'>;

type Sort = 'cashback' | 'protein' | 'perGram';
const SORT_LABEL: Record<Sort, string> = {
  cashback: 'highest cashback first',
  protein: 'most protein per scoop first',
  perGram: 'lowest ₹ per gram first',
};

export const CATEGORY_TITLE: Record<ProductType | 'all', string> = {
  all: 'All products',
  whey: 'Whey protein',
  isolate: 'Whey isolate',
  plant: 'Plant protein',
  creatine: 'Creatine',
};

const TAGS: { id: ProductTag; label: string }[] = [
  { id: 'veg', label: 'Veg' },
  { id: 'lactose_free', label: 'Lactose-free' },
  { id: 'budget', label: 'Budget' },
  { id: 'premium', label: 'Premium' },
];

const brandById = new Map(BRANDS.map((b) => [b.id, b]));

export function ProductListingScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const [category, setCategory] = useState<ProductType | 'all'>(params?.category ?? 'all');
  const [tags, setTags] = useState<ProductTag[]>(params?.tag ? [params.tag] : []);
  const [sort, setSort] = useState<Sort>('cashback');
  const { data: stores, isPending, isError, fetchStatus, refetch } = useFitnessStores();
  const prices = useTypedPrices();

  const ratesLoading = !stores && isPending && fetchStatus === 'fetching';
  const ratesFailed = !stores && (isError || fetchStatus === 'paused');

  const inCategory = useMemo(
    () => PRODUCTS.filter((p) => category === 'all' || p.type === category),
    [category],
  );
  const availableTags = TAGS.filter((t) => inCategory.some((p) => p.tags.includes(t.id)));

  const list = useMemo(() => {
    const rate = (p: Product) => topRateForBrand(brandById.get(p.brandId), stores);
    const perGram = (p: Product) => {
      const typed = prices.get(p.id);
      return typed ? priceBreakdown(typed, p)?.perGram ?? null : null;
    };
    const filtered = inCategory.filter((p) => tags.every((t) => p.tags.includes(t)));
    const name = (p: Product) => `${brandById.get(p.brandId)?.name ?? ''} ${p.name}`;
    return [...filtered].sort((a, b) => {
      if (sort === 'protein') return b.activePerServingGrams - a.activePerServingGrams;
      if (sort === 'perGram') {
        const pa = perGram(a);
        const pb = perGram(b);
        if (pa !== null && pb !== null) return pa - pb;
        if (pa !== null) return -1;
        if (pb !== null) return 1;
        return name(a).localeCompare(name(b));
      }
      const ra = rate(a);
      const rb = rate(b);
      const va = ra && ra.unit === 'percent' ? ra.value : -1;
      const vb = rb && rb.unit === 'percent' ? rb.value : -1;
      return vb - va || name(a).localeCompare(name(b));
    });
  }, [inCategory, tags, sort, stores, prices]);

  const toggleTag = (t: ProductTag) => {
    play('filterSelect');
    setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));
  };

  const openSort = () =>
    dialog.show({
      type: 'single',
      haptic: 'light',
      title: 'Sort by',
      content: (
        <View style={{ gap: spacing[4] }}>
          {(Object.keys(SORT_LABEL) as Sort[]).map((s) => (
            <Pressable
              key={s}
              accessibilityRole="radio"
              accessibilityState={{ selected: sort === s }}
              onPress={() => {
                setSort(s);
                dialog.hide();
              }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[12], paddingVertical: spacing[12] }}
            >
              <Icon
                name={sort === s ? 'check-circle-filled' : 'check-circle-outline'}
                size={iconSize[20]}
                color={sort === s ? colors.action.tertiary.text : colors.icon.disabled}
              />
              <Text variant="body14Medium" color={colors.text.primary}>
                {s === 'cashback' ? 'Highest cashback' : s === 'protein' ? 'Protein per scoop' : '₹ per gram (prices you typed)'}
              </Text>
            </Pressable>
          ))}
        </View>
      ),
      primaryLabel: 'Done',
    });

  const rows: Product[][] = [];
  for (let i = 0; i < list.length; i += 2) rows.push(list.slice(i, i + 2));

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <Header
          leading="back"
          title={CATEGORY_TITLE[category]}
          trailingIcon="search-outline"
          trailingAccessibilityLabel="Search"
          onTrailingPress={() => navigation.navigate('Search')}
          onLeadingPress={() => navigation.goBack()}
        />
        <ScrollView contentContainerStyle={{ paddingBottom: spacing[48], gap: spacing[12] }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            accessibilityRole="radiogroup"
            contentContainerStyle={{ paddingHorizontal: spacing[16], paddingTop: spacing[8], gap: spacing[8] }}
          >
            {(Object.keys(CATEGORY_TITLE) as (ProductType | 'all')[]).map((c) => (
              <Chip
                key={c}
                label={c === 'all' ? 'All' : CATEGORY_TITLE[c]}
                size={32}
                state={category === c ? 'selected' : 'default'}
                onPress={() => {
                  play('filterSelect');
                  setCategory(c);
                  setTags([]);
                }}
              />
            ))}
          </ScrollView>
          {availableTags.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: spacing[16], gap: spacing[8] }}
            >
              {availableTags.map((t) => (
                <Chip
                  key={t.id}
                  label={t.label}
                  size={32}
                  state={tags.includes(t.id) ? 'selected' : 'default'}
                  onPress={() => toggleTag(t.id)}
                />
              ))}
            </ScrollView>
          ) : null}

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: spacing[12],
              paddingHorizontal: spacing[16],
            }}
          >
            <Text variant="body12Regular" color={colors.text.secondary} style={{ flex: 1 }}>
              {list.length} {list.length === 1 ? 'product' : 'products'} ·{' '}
              {tags.length > 0 ? TAGS.filter((t) => tags.includes(t.id)).map((t) => t.label).join(', ') : SORT_LABEL[sort]}
            </Text>
            <Chip
              label={sort === 'cashback' ? 'Highest cashback' : sort === 'protein' ? 'Protein per scoop' : '₹ per gram'}
              size={32}
              trailingIcon="filter-sliders"
              onPress={openSort}
            />
          </View>

          {ratesFailed ? (
            <InlineMessage
              tone="warning"
              title="Couldn’t load cashback rates"
              message="Products and ₹ per gram are still accurate. Cashback shows up once rates load."
              primaryActionLabel="Try again"
              onPrimaryAction={() => refetch()}
              style={{ marginHorizontal: spacing[16] }}
            />
          ) : null}

          {list.length === 0 ? (
            <ScreenState
              variant="no-results"
              title="No matching results"
              body="Try adjusting your filters."
              actionLabel="Clear filters"
              onAction={() => setTags([])}
            />
          ) : (
            <View style={{ paddingHorizontal: spacing[16], gap: spacing[12] }}>
              {rows.map((row) => (
                <View key={row.map((p) => p.id).join('|')} style={{ flexDirection: 'row', gap: spacing[12] }}>
                  {row.map((p) => {
                    const b = brandById.get(p.brandId);
                    const typed = prices.get(p.id);
                    const pg = typed ? priceBreakdown(typed, p)?.perGram : undefined;
                    return (
                      <View key={p.id} style={{ flex: 1 }}>
                        <ProductCard
                          layout="grid"
                          product={p}
                          brandName={b?.name ?? ''}
                          topRate={topRateForBrand(b, stores)}
                          rateLoading={ratesLoading}
                          perGramText={pg ? formatPerGram(pg) : undefined}
                          onPress={() => navigation.push('Product', { productId: p.id })}
                        />
                      </View>
                    );
                  })}
                  {row.length === 1 ? <View style={{ flex: 1 }} /> : null}
                </View>
              ))}
            </View>
          )}

          <Text variant="body12Regular" color={colors.text.secondary} style={{ paddingHorizontal: spacing[16] }}>
            ₹ per gram = pack price ÷ total protein in the pack, from the price you type on a product. Cashback rates are
            live from CashKaro.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
