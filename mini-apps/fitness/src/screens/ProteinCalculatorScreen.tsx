/**
 * ProteinCalculatorScreen — "Protein ₹ per gram".
 *
 * The user picks a product (label facts from the brand's page, dated) and
 * types the price they see. We show ₹ per gram of protein (or creatine) "per
 * label claim", ₹ per serving, and an estimated cashback line for each store
 * that sells the brand, using CashKaro's live rate. No price is stored.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, ScrollView, Pressable, BackHandler, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Input, Chip, Divider, Button } from '../atoms';
import { SearchBar, WhereToBuyRow } from '../molecules';
import { Header, ScreenState } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, borderWidth, motion } from '../tokens';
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
import { buildSellerRows } from '../lib/whereToBuy';
import { getTypedPrice, setTypedPrice } from '../lib/typedPrices';
import { addToCompare, useCompare, COMPARE_MAX } from '../lib/compareStore';
import { useClickOut } from '../lib/useClickOut';
import { toast } from '../lib/toast';
import { formatDate } from '../lib/formatDate';
import Animated from 'react-native-reanimated';
import { useKeyboardPadding } from '../lib/useKeyboardInset';
import { analytics, Events } from '../analytics';
import { play } from '../lib/haptics';
import { useCatalog, getCatalog } from '../catalog';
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
  return getCatalog().brandById.get(id)?.name ?? '';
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
      <Text variant="body12Regular" color={colors.text.secondary}>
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
  const { brands: BRANDS, products: PRODUCTS } = useCatalog();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const kb = useKeyboardPadding();
  const [selectedId, setSelectedId] = useState<string | undefined>(params?.productId);
  const [query, setQuery] = useState('');
  const [type, setType] = useState<ProductType | 'all'>(params?.type ?? 'all');
  const [priceText, setPriceTextState] = useState(() => {
    const p = params?.productId ? getTypedPrice(params.productId) : null;
    return p ? String(p) : '';
  });
  const { data: liveStores } = useFitnessStores();
  const compare = useCompare();
  const { openClickOut, clickOutSheets } = useClickOut();

  const product = PRODUCTS.find((p) => p.id === selectedId);

  // Each product keeps its own typed price for the session (compare, Tools).
  const setPriceText = (t: string) => {
    setPriceTextState(t);
    if (product) {
      const v = parseRupees(t);
      setTypedPrice(product.id, Number.isFinite(v) && v > 0 && v < 100000 ? v : null);
    }
  };
  const pickProduct = (id: string | undefined) => {
    setSelectedId(id);
    const p = id ? getTypedPrice(id) : null;
    setPriceTextState(p ? String(p) : '');
  };

  // Android Back mirrors the header back (P1-13): result → picker → leave.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (selectedId && !params?.productId) {
        pickProduct(undefined);
        return true;
      }
      return false;
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, params?.productId]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((p) => type === 'all' || p.type === type).filter(
      (p) => !q || `${brandName(p.brandId)} ${p.name}`.toLowerCase().includes(q),
    );
  }, [query, type]);

  const price = parseRupees(priceText);
  const result = product ? priceBreakdown(price, product) : null;
  // The result moment (spec §2.13): one success tap and ppg_calc_use the
  // first time a product gets a valid result.
  const celebrated = useRef(new Set<string>());
  const hasResult = !!result;
  useEffect(() => {
    if (!product || !hasResult || celebrated.current.has(product.id)) return;
    const id = product.id;
    // Wait for typing to settle so "1", "12", "129" don't each count.
    const timer = setTimeout(() => {
      celebrated.current.add(id);
      play('success');
      analytics.track(Events.PPG_CALC_USE, { item_id: id, surface: 'calculator' });
    }, motion.settleDelay);
    return () => clearTimeout(timer);
  }, [product, hasResult, price]);
  const brand = product ? BRANDS.find((b) => b.id === product.brandId) : undefined;
  const rows = useMemo(
    () => (brand ? buildSellerRows(brand, liveStores, Number.isFinite(price) && price > 0 ? price : null) : []),
    [liveStores, brand, price],
  );
  const inCompare = !!product && compare.includes(product.id);
  const shareResult = () => {
    if (!product || !result) return;
    const link = `https://play.google.com/store/apps/details?id=com.cashkaro.fitness&utm_source=share_calc&utm_campaign=${encodeURIComponent(product.id)}`;
    Share.share({
      message: `${brandName(product.brandId)} ${product.name} at ${formatINR(price)} works out to ${formatPerGram(result.perGram)} per gram of ${product.type === 'creatine' ? 'creatine' : 'protein'} (per label). Compare yours on GainKaro: ${link}`,
    }).catch(() => undefined);
  };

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
            <ScreenState
              variant="no-results"
              title="No matching results"
              body="Try another name or filter."
              actionLabel="Clear search"
              onAction={() => {
                setQuery('');
                setType('all');
              }}
            />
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
                    pickProduct(p.id);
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
          onLeadingPress={() => (params?.productId ? navigation.goBack() : pickProduct(undefined))}
        />
        <Animated.View style={[{ flex: 1 }, kb]}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: spacing[16], gap: spacing[24], paddingBottom: spacing[32] }}
        >
          <View style={{ gap: spacing[4] }}>
            <Text variant="body14Medium" color={colors.text.secondary}>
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
            placeholder="Type the price"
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
              <Text variant="body12Regular" color={colors.text.secondary}>
                Per label claim
              </Text>
              <Divider style="solid" />
              <Text variant="body14Regular" color={colors.text.secondary}>
                {formatINR(Math.round(result.perServing * 100) / 100)} per scoop · about{' '}
                {Math.floor(result.servings)} scoops · {Math.round(result.activeGrams).toLocaleString('en-IN')} g {unit} in
                the pack
              </Text>
            </View>
          ) : (
            <Text variant="body14Regular" color={colors.text.secondary}>
              Type the price on the store page to see what you pay per gram of {unit}.
            </Text>
          )}

          {result ? (
            <View style={{ flexDirection: 'row', gap: spacing[8] }}>
              <Button
                label={inCompare ? 'Added to compare' : 'Add to compare'}
                variant="outline"
                tone="main"
                size={36}
                icon="leading"
                iconName={inCompare ? 'check-outline' : 'feat-sparkle-outline'}
                onPress={() => {
                  if (inCompare) return;
                  if (!addToCompare(product.id)) {
                    toast.show({ text: 'Compare holds 3 products. Remove one first.', tone: 'warning' });
                    return;
                  }
                  const n = compare.length + 1;
                  toast.show({
                    text: 'Added to compare',
                    tone: 'success',
                    ...(n >= 2 ? { actionLabel: 'Compare', onAction: () => navigation.navigate('Compare') } : {}),
                  });
                }}
              />
              <Button label="Share" variant="outline" tone="main" size={36} onPress={shareResult} />
            </View>
          ) : null}

          {result && rows.length > 0 ? (
            <View style={{ gap: spacing[4] }}>
              <Text variant="body16SemiBold" color={colors.text.primary} accessibilityRole="header">
                Cashback on this price
              </Text>
              {rows.map((r, i) => (
                <View key={r.slug}>
                  {i > 0 ? <Divider style="solid" /> : null}
                  <WhereToBuyRow
                    storeName={r.name}
                    logo={r.logo}
                    status={r.status}
                    rateLabel={r.rateLabel}
                    boostedFrom={r.boostedFrom}
                    estimate={r.estimate}
                    mostCashback={i === 0 && r.status === 'cashback'}
                    note={r.note}
                    onShopAndEarn={
                      r.cashbackUrl
                        ? () =>
                            void openClickOut({
                              kind: 'store',
                              url: r.cashbackUrl,
                              slug: r.slug,
                              name: r.name,
                              logo: r.logo,
                              offerLine: r.offerLine,
                              rateLabel: r.rateLabel?.split(' ')[0],
                            })
                        : undefined
                    }
                    onSeeRates={() => navigation.navigate('Store', { slug: r.slug })}
                  />
                </View>
              ))}
              <Text variant="body12Regular" color={colors.text.secondary}>
                Estimates use the rate each store pays on supplements, rounded down to ₹1. If a store’s rate varies by
                product we show “See rates” instead of a ₹ figure. The store confirms cashback after its return period.
              </Text>
            </View>
          ) : null}

          <Text variant="body12Regular" color={colors.text.secondary}>
            Label facts from {brandName(product.brandId)}’s product page, checked on {formatDate(product.checkedOn)}.
            We don’t test products.
          </Text>
        </ScrollView>
        </Animated.View>
        {compare.length > 0 ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing[12],
              paddingHorizontal: spacing[16],
              paddingVertical: spacing[12],
              borderTopWidth: borderWidth.thin,
              borderTopColor: colors.border.subtle3,
              backgroundColor: colors.surface.default,
            }}
          >
            <Text variant="body14Medium" color={colors.text.primary} style={{ flex: 1 }}>
              {compare.length} of {COMPARE_MAX} in compare
              {compare.length < COMPARE_MAX ? ' · add one more or compare now' : ''}
            </Text>
            <Button
              label="Compare"
              variant="solid"
              tone="main"
              size={36}
              disabled={compare.length < 2}
              onPress={() => navigation.navigate('Compare')}
            />
          </View>
        ) : null}
      </SafeAreaView>
      {clickOutSheets}
    </View>
  );
}
