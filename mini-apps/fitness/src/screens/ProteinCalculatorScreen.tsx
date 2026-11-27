/**
 * ProteinCalculatorScreen — "Protein ₹ per gram".
 *
 * The user picks a product (label facts from the brand's page, dated) and
 * types the price they see. We show ₹ per gram of protein (or creatine) "per
 * label claim", ₹ per serving, and an estimated cashback line for each store
 * that sells the brand, using CashKaro's live rate. No price is stored.
 */
import React, { useMemo, useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Input, Chip, Divider } from '../atoms';
import { SearchBar } from '../molecules';
import { Header, ScreenState } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, borderWidth } from '../tokens';
import { PRODUCTS } from '../data/catalog/products';
import { BRANDS } from '../data/catalog/brands';
import type { Product, ProductType } from '../data/catalog/types';
import {
  priceBreakdown,
  activePercent,
  cashbackEstimate,
  formatPerGram,
  parseRupees,
} from '../lib/pricePerGram';
import { formatINR } from '../lib/money';
import { useFitnessStores } from '../query/useFitnessStores';
import { sortBySupplementRate } from '../api/fitnessStoresMapper';
import Animated from 'react-native-reanimated';
import { useKeyboardPadding } from '../lib/useKeyboardInset';
import { analytics, Events } from '../analytics';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ProteinCalculator'>;
type Rt = RouteProp<RootStackParamList, 'ProteinCalculator'>;

const TYPE_FILTERS: { id: ProductType | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'whey', label: 'Whey' },
  { id: 'isolate', label: 'Isolate' },
  { id: 'plant', label: 'Plant' },
  { id: 'creatine', label: 'Creatine' },
];

function brandName(id: string): string {
  return BRANDS.find((b) => b.id === id)?.name ?? '';
}

function packLabel(g: number): string {
  return g >= 1000 ? `${parseFloat((g / 1000).toFixed(2))} kg` : `${g} g`;
}

function ProductRow({ product, onPress }: { product: Product; onPress: () => void }) {
  const unit = product.type === 'creatine' ? 'creatine' : 'protein';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${brandName(product.brandId)} ${product.name}`}
      onPress={onPress}
      style={({ pressed }) => ({
        padding: spacing[12],
        borderRadius: radius.lg,
        borderWidth: borderWidth.thin,
        borderColor: colors.border.subtle3,
        backgroundColor: pressed ? colors.surface.sunken : colors.surface.default,
        gap: spacing[2],
      })}
    >
      <Text variant="body12Medium" color={colors.text.tertiary}>
        {brandName(product.brandId)}
      </Text>
      <Text variant="body14SemiBold" color={colors.text.primary}>
        {product.name}
      </Text>
      <Text variant="body12Regular" color={colors.text.secondary}>
        {packLabel(product.packGrams)} · {product.activePerServingGrams} g {unit} per {product.servingGrams} g scoop
      </Text>
    </Pressable>
  );
}

export function ProteinCalculatorScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const kb = useKeyboardPadding();
  const [selectedId, setSelectedId] = useState<string | undefined>(params?.productId);
  const [query, setQuery] = useState('');
  const [type, setType] = useState<ProductType | 'all'>(params?.type ?? 'all');
  const [priceText, setPriceText] = useState('');
  const { data: liveStores } = useFitnessStores();

  const product = PRODUCTS.find((p) => p.id === selectedId);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((p) => type === 'all' || p.type === type).filter(
      (p) => !q || `${brandName(p.brandId)} ${p.name}`.toLowerCase().includes(q),
    );
  }, [query, type]);

  const price = parseRupees(priceText);
  const result = product ? priceBreakdown(price, product) : null;
  const brand = product ? BRANDS.find((b) => b.id === product.brandId) : undefined;
  const sellers = useMemo(
    () => (brand ? sortBySupplementRate((liveStores ?? []).filter((s) => brand.soldAt.includes(s.slug))) : []),
    [liveStores, brand],
  );

  // ── Pick a product ─────────────────────────────────────────────────────
  if (!product) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background.default }}>
        <StatusBar style="dark" />
        <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1 }}>
          <Header leading="back" title="Protein ₹ per gram" onLeadingPress={() => navigation.goBack()} />
          <View style={{ paddingHorizontal: spacing[16], gap: spacing[12], paddingBottom: spacing[8] }}>
            <SearchBar
              value={query}
              placeholder="Search brand or product"
              onChangeText={setQuery}
              onClear={() => setQuery('')}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing[8] }}>
              {TYPE_FILTERS.map((f) => (
                <Chip
                  key={f.id}
                  label={f.label}
                  size={32}
                  state={type === f.id ? 'selected' : 'default'}
                  onPress={() => setType(f.id)}
                />
              ))}
            </ScrollView>
          </View>
          <Animated.View style={[{ flex: 1 }, kb]}>
          {list.length === 0 ? (
            <ScreenState title="No match" body="Try another name or filter." />
          ) : (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ padding: spacing[16], gap: spacing[8], paddingBottom: spacing[32] }}
            >
              {list.map((p) => (
                <ProductRow
                  key={p.id}
                  product={p}
                  onPress={() => {
                    analytics.track(Events.SELECT_CONTENT, { content_type: 'ppg_product', item_id: p.id });
                    setSelectedId(p.id);
                  }}
                />
              ))}
            </ScrollView>
          )}
          </Animated.View>
        </SafeAreaView>
      </View>
    );
  }

  // ── Calculate ─────────────────────────────────────────────────────────
  const unit = product.type === 'creatine' ? 'creatine' : 'protein';
  const pct = activePercent(product);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.default }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1 }}>
        <Header
          leading="back"
          title="Protein ₹ per gram"
          onLeadingPress={() => (params?.productId ? navigation.goBack() : setSelectedId(undefined))}
        />
        <Animated.View style={[{ flex: 1 }, kb]}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: spacing[16], gap: spacing[20], paddingBottom: spacing[32] }}
        >
          <View style={{ gap: spacing[4] }}>
            <Text variant="body14Medium" color={colors.text.tertiary}>
              {brandName(product.brandId)}
            </Text>
            <Text variant="heading20SemiBold" color={colors.text.primary}>
              {product.name}
            </Text>
            <Text variant="body14Regular" color={colors.text.secondary}>
              {packLabel(product.packGrams)} pack · {product.activePerServingGrams} g {unit} per{' '}
              {product.servingGrams} g scoop{pct !== null ? ` (${pct}% ${unit})` : ''}
            </Text>
          </View>

          <Input
            label="Price you see (₹)"
            placeholder="e.g. 2499"
            keyboardType="decimal-pad"
            value={priceText}
            onChangeText={setPriceText}
            leadingText="₹"
            hint={priceText && !Number.isFinite(price) ? 'Enter a price like 2499 or 2499.50' : undefined}
            state={priceText && !Number.isFinite(price) ? 'error' : undefined}
          />

          {result ? (
            <View
              accessible
              accessibilityLabel={`${formatPerGram(result.perGram)} per gram of ${unit}, per label claim`}
              style={{
                padding: spacing[16],
                borderRadius: radius.xl,
                backgroundColor: colors.background.emphasis,
                gap: spacing[8],
              }}
            >
              <Text variant="display32Bold" color={colors.text.primary}>
                {formatPerGram(result.perGram)}
                <Text variant="body16Medium" color={colors.text.secondary}>
                  {' '}per g {unit}
                </Text>
              </Text>
              <Text variant="body12Regular" color={colors.text.tertiary}>
                Per label claim
              </Text>
              <Divider style="solid" />
              <Text variant="body14Regular" color={colors.text.secondary}>
                {formatINR(Math.round(result.perServing * 100) / 100)} per scoop · about{' '}
                {Math.floor(result.servings)} scoops · {Math.round(result.activeGrams)} g {unit} in the pack
              </Text>
            </View>
          ) : (
            <Text variant="body14Regular" color={colors.text.secondary}>
              Type the price on the store page to see what you pay per gram of {unit}.
            </Text>
          )}

          {result && sellers.length > 0 ? (
            <View style={{ gap: spacing[8] }}>
              <Text variant="body16SemiBold" color={colors.text.primary}>
                Cashback on this price
              </Text>
              {sellers.map((s) => {
                // Only the rate that applies to protein counts (P0-02); a store
                // whose supplement rate is unknown gets no rupee figure.
                const est =
                  s.supplementRate === null
                    ? null
                    : s.supplementRateUnit === 'percent'
                      ? cashbackEstimate(price, s.supplementRate)
                      : s.supplementRate;
                const rateNote =
                  s.supplementRate === null
                    ? 'Rate varies by product. See rates'
                    : `est., ${s.supplementRateText}${s.supplementRateCategory ? ` on ${s.supplementRateCategory}` : ''}`;
                return (
                  <Pressable
                    key={s.slug}
                    accessibilityRole="button"
                    accessibilityLabel={
                      est !== null ? `${s.name}, about ${formatINR(est)} back, ${rateNote}` : `${s.name}, ${rateNote}`
                    }
                    onPress={() => navigation.navigate('Store', { slug: s.slug })}
                    style={({ pressed }) => ({
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: spacing[12],
                      borderRadius: radius.lg,
                      borderWidth: borderWidth.thin,
                      borderColor: colors.border.subtle3,
                      backgroundColor: pressed ? colors.surface.sunken : colors.surface.default,
                    })}
                  >
                    <Text variant="body14SemiBold" color={colors.text.primary}>
                      {s.name}
                    </Text>
                    <Text variant="body14SemiBold" color={colors.cashback.text}>
                      {est !== null ? `+ about ${formatINR(est)} back` : ''}
                      <Text variant="body12Regular" color={colors.text.tertiary}>
                        {est !== null ? ` (${rateNote})` : rateNote}
                      </Text>
                    </Text>
                  </Pressable>
                );
              })}
              <Text variant="body12Regular" color={colors.text.tertiary}>
                Estimate only. Cashback is confirmed by the store after the return period, and stores
                that sell many brands may pay a different rate on this one.
              </Text>
            </View>
          ) : null}

          <Text variant="body12Regular" color={colors.text.tertiary}>
            Label facts from {brandName(product.brandId)}’s product page, checked on {product.checkedOn}.
            We don’t test products.
          </Text>
        </ScrollView>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}
