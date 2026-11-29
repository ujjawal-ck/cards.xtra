/**
 * ProductScreen — one catalogue product (Figma pdp 50:1088 / 51:1426, spec
 * §3.2). Top → bottom: product image with back + share · brand + "Authenticity
 * check" · name · tags · cashback strip · Label facts · "What does your
 * protein cost?" (type the price you see) · Where to buy (every seller, at
 * the supplement rate, P0-02 / P1-01) · Check your tub · Similar products ·
 * sticky "Shop & Earn up to {rate}" to the store paying the most.
 *
 * No stored prices (decision 6): ₹ per gram and "+ about ₹x back" appear only
 * after the user types a price. Pack-size chips and the gallery counter are
 * hidden: the catalogue has one pack and one image per product (C5).
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, View, ScrollView, Image, Pressable, Share, RefreshControl } from 'react-native';
import { ScrollTopBar, useScrollY } from '../organisms/ScrollTopBar';
import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Input, SkeletonBlock, Divider, Icon } from '../atoms';
import { ProductCard, PRODUCT_CARD_RAIL_W, WhereToBuyRow, InlineMessage } from '../molecules';
import { Header, MastheadHeader, FooterButtons, ScreenState, CheckTubCard } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, layout, elevation, iconSize, motion } from '../tokens';
import { productImage, brandLogo } from '../assets/images/catalog';
import { useFitnessStores } from '../query/useFitnessStores';
import { priceBreakdown, parseRupees, formatPerGram } from '../lib/pricePerGram';
import { packLabel, productTag, topRateForBrand, rateText } from '../lib/catalogRates';
import { buildSellerRows, rateShares, type SellerRow } from '../lib/whereToBuy';
import { getTypedPrice, setTypedPrice, useTypedPrices } from '../lib/typedPrices';
import { formatINR } from '../lib/money';
import { formatDate } from '../lib/formatDate';
import { useClickOut } from '../lib/useClickOut';
import { analytics, Events } from '../analytics';
import { play } from '../lib/haptics';
import { useCatalog } from '../catalog';
import type { Product } from '../catalog';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Product'>;
type Rt = RouteProp<RootStackParamList, 'Product'>;

const IMAGE_H = 320;
const PLAY_LINK = 'https://play.google.com/store/apps/details?id=com.cashkaro.fitness';

function tagsOf(p: Product): string[] {
  const out: string[] = [];
  if (p.tags.includes('veg')) out.push('Veg');
  if (p.tags.includes('lactose_free')) out.push('Lactose-free');
  if (p.tags.includes('budget')) out.push('Budget');
  if (p.tags.includes('premium')) out.push('Premium');
  out.push({ whey: 'Whey', isolate: 'Isolate', plant: 'Plant protein', creatine: 'Creatine' }[p.type]);
  return out;
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, padding: spacing[12], gap: spacing[2], borderRadius: radius.lg, backgroundColor: colors.surface.sunken }}>
      <Text variant="heading20Bold" color={colors.text.primary}>
        {value}
      </Text>
      <Text variant="body12Regular" color={colors.text.secondary}>
        {label}
      </Text>
    </View>
  );
}

export function ProductScreen() {
  const { brands: BRANDS, products: PRODUCTS } = useCatalog();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const insets = useSafeAreaInsets();
  const { scrollY, onScroll } = useScrollY();
  const product = PRODUCTS.find((p) => p.id === params?.productId);
  const brand = product ? BRANDS.find((b) => b.id === product.brandId) : undefined;
  const { data: stores, isPending, isError, fetchStatus, refetch, isRefetching } = useFitnessStores();
  const { openClickOut, clickOutSheets } = useClickOut();
  useTypedPrices();
  const celebrated = useRef(false);
  const celebrateTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (celebrateTimer.current) clearTimeout(celebrateTimer.current);
  }, []);
  const [priceText, setPriceText] = useState(() => {
    const p = product ? getTypedPrice(product.id) : null;
    return p ? String(p) : '';
  });

  const price = parseRupees(priceText);
  const typed = Number.isFinite(price) && price > 0 ? price : null;
  const unit = product?.type === 'creatine' ? 'creatine' : 'protein';
  const facts = product ? priceBreakdown(1, product) : null; // pack facts (price-independent)
  const result = product && typed ? priceBreakdown(typed, product) : null;
  const rows: SellerRow[] = useMemo(
    () => (brand ? buildSellerRows(brand, stores, typed) : []),
    [brand, stores, typed],
  );
  const shares = useMemo(() => rateShares(rows), [rows]);
  const top = brand ? topRateForBrand(brand, stores) : null;
  const best = rows.find((r) => r.status === 'cashback' && r.cashbackUrl);
  // No known supplement rate, but a store that sells it still pays cashback
  // on some categories: send the user there rather than a dead footer.
  const fallback = best ? undefined : rows.find((r) => r.status === 'rate-unknown' && r.cashbackUrl);
  const knownCount = rows.filter((r) => r.status === 'cashback').length;
  const ratesLoading = !stores && isPending && fetchStatus === 'fetching';
  const ratesFailed = !stores && (isError || fetchStatus === 'paused');
  const similar = useMemo(
    () => (product ? PRODUCTS.filter((p) => p.type === product.type && p.id !== product.id).slice(0, 8) : []),
    [product],
  );

  if (!product || !brand) {
    return (
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1, backgroundColor: colors.background.default }}>
        <StatusBar style="dark" />
        <Header leading="back" title="Product" onLeadingPress={() => navigation.goBack()} />
        <ScreenState
          title="Product not found"
          body="Go back and pick another product."
          actionLabel="Go back"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const shop = (r: SellerRow) => {
    analytics.track(Events.SELECT_CONTENT, { content_type: 'where_to_buy', item_id: `${product.id}:${r.slug}` });
    void openClickOut({
      kind: 'store',
      url: r.cashbackUrl,
      slug: r.slug,
      name: r.name,
      logo: r.logo,
      offerLine: r.offerLine,
      rateLabel: r.rateLabel?.split(' ')[0],
    });
  };

  const share = () => {
    const link = `${PLAY_LINK}&utm_source=share_product&utm_campaign=${encodeURIComponent(product.id)}`;
    Share.share({
      message: `${brand.name} ${product.name}${top ? `: up to ${rateText(top)} cashback` : ''} on GainKaro. Compare protein by ₹ per gram before you buy: ${link}`,
    }).catch(() => undefined);
  };

  const onPrice = (t: string) => {
    setPriceText(t);
    const v = parseRupees(t);
    const valid = Number.isFinite(v) && v > 0;
    // First result for this product: a success tap and the funnel event,
    // once typing settles so each keystroke doesn't count.
    if (celebrateTimer.current) clearTimeout(celebrateTimer.current);
    if (valid && !celebrated.current) {
      const id = product.id;
      celebrateTimer.current = setTimeout(() => {
        celebrated.current = true;
        play('success');
        analytics.track(Events.PPG_CALC_USE, { item_id: id, surface: 'product' });
      }, motion.settleDelay);
    }
    setTypedPrice(product.id, valid ? v : null);
  };

  const afterCashbackPerGram =
    result && top && top.unit === 'percent' ? result.perGram * (1 - top.value / 100) : null;
  const afterCashbackTotal = typed && top && top.unit === 'percent' ? Math.floor(typed * (1 - top.value / 100)) : null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
      <StatusBar style="dark" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => refetch()}
            progressViewOffset={insets.top}
            tintColor={colors.action.primary.default}
            colors={[colors.action.primary.default]}
          />
        }
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: layout.stickyFooterInset + insets.bottom + spacing[24] }}
      >
        {/* Image */}
        <View style={{ height: IMAGE_H + insets.top, backgroundColor: colors.background.emphasis }}>
          <Image source={productImage(product)} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        </View>

        {/* Title block */}
        <View style={{ backgroundColor: colors.surface.default, padding: spacing[16], gap: spacing[12] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[8] }}>
            {brandLogo[brand.id] ? (
              <Image source={brandLogo[brand.id]!} style={{ width: spacing[64], height: spacing[24] }} resizeMode="contain" />
            ) : null}
            <Pressable
              accessibilityRole="link"
              onPress={() => navigation.navigate('Brand', { brandId: brand.id })}
              hitSlop={spacing[12]}
              style={{ flex: 1 }}
            >
              <Text variant="body16SemiBold" color={colors.text.link}>
                {brand.name}
              </Text>
            </Pressable>
            {brand.verifySteps.length > 0 ? (
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`${brand.name} authenticity check`}
                onPress={() => navigation.navigate('Brand', { brandId: brand.id })}
                hitSlop={spacing[12]}
                style={{
                  paddingHorizontal: spacing[8],
                  paddingVertical: spacing[2],
                  borderRadius: radius.full,
                  backgroundColor: colors.feedback.success.subtle,
                }}
              >
                <Text variant="body12SemiBold" color={colors.feedback.success.text}>
                  Authenticity check
                </Text>
              </Pressable>
            ) : null}
          </View>
          <Text variant="heading22SemiBold" color={colors.text.primary} accessibilityRole="header">
            {product.name}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[8] }}>
            {tagsOf(product).map((t) => (
              <View
                key={t}
                style={{ paddingHorizontal: spacing[8], paddingVertical: spacing[2], borderRadius: radius.sm, backgroundColor: colors.background.emphasis }}
              >
                <Text variant="body12Medium" color={colors.text.primary}>
                  {t}
                </Text>
              </View>
            ))}
          </View>
          {ratesLoading ? (
            <SkeletonBlock width="100%" height={spacing[40]} radius={radius.lg} />
          ) : top ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing[8],
                padding: spacing[12],
                borderRadius: radius.lg,
                backgroundColor: colors.cashback.subtle,
              }}
            >
              <Icon name="desc-cashback" size={iconSize[16]} color={colors.cashback.text} />
              <Text variant="body14SemiBold" color={colors.cashback.text} style={{ flex: 1 }}>
                Up to {rateText(top)} cashback at {knownCount} {knownCount === 1 ? 'store' : 'stores'}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Label facts */}
        <View style={{ marginTop: spacing[8], backgroundColor: colors.surface.default, padding: spacing[16], gap: spacing[12] }}>
          <View style={{ gap: spacing[2] }}>
            <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
              Label facts
            </Text>
            <Text variant="body12Regular" color={colors.text.secondary}>
              From {brand.name}’s label, checked {formatDate(product.checkedOn)}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing[8] }}>
            <Fact value={`${product.activePerServingGrams} g`} label={`${unit === 'creatine' ? 'Creatine' : 'Protein'} per scoop`} />
            <Fact value={String(Math.floor(facts?.servings ?? 0))} label="Servings per pack" />
          </View>
          <View style={{ flexDirection: 'row', gap: spacing[8] }}>
            <Fact value={`${product.servingGrams} g`} label="Scoop size" />
            <Fact
              value={`${Math.round(facts?.activeGrams ?? 0).toLocaleString('en-IN')} g`}
              label={`${unit === 'creatine' ? 'Creatine' : 'Protein'} in the pack`}
            />
          </View>
        </View>

        {/* Price calculator */}
        <View style={{ marginTop: spacing[8], backgroundColor: colors.surface.default, padding: spacing[16], gap: spacing[12] }}>
          <View style={{ gap: spacing[2] }}>
            <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
              What does your {unit} cost?
            </Text>
            <Text variant="body12Regular" color={colors.text.secondary}>
              Type the price you see on the store. We work out the cost of each gram of {unit}.
            </Text>
          </View>
          <Input
            label="Price you see (₹)"
            placeholder="₹"
            keyboardType="number-pad"
            value={priceText}
            onChangeText={onPrice}
            hint={`For the ${packLabel(product.packGrams)} pack`}
          />
          {result ? (
            <>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: spacing[12],
                  padding: spacing[16],
                  borderRadius: radius.lg,
                  backgroundColor: colors.background.emphasis,
                }}
              >
                <View>
                  <Text variant="heading24Bold" color={colors.text.primary}>
                    {formatPerGram(result.perGram)}
                  </Text>
                  <Text variant="body12Regular" color={colors.text.secondary}>
                    per gram of {unit}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', flexShrink: 1 }}>
                  <Text variant="body14SemiBold" color={colors.text.primary}>
                    {formatINR(Math.round(result.perServing * 100) / 100)} / scoop
                  </Text>
                  {afterCashbackPerGram !== null ? (
                    <Text variant="body12SemiBold" color={colors.cashback.text}>
                      {formatPerGram(afterCashbackPerGram)}/g after cashback
                    </Text>
                  ) : null}
                </View>
              </View>
              <Text variant="body12Regular" color={colors.text.secondary}>
                {formatINR(typed!)} ÷ {Math.round(result.activeGrams).toLocaleString('en-IN')} g {unit}.
                {afterCashbackTotal !== null && top
                  ? ` After up to ${rateText(top)} cashback you pay about ${formatINR(afterCashbackTotal)}.`
                  : ''}
              </Text>
            </>
          ) : null}
        </View>

        {/* Where to buy */}
        <View style={{ marginTop: spacing[8], backgroundColor: colors.surface.default, padding: spacing[16], gap: spacing[4] }}>
          <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
            Where to buy
          </Text>
          <Text variant="body12Regular" color={colors.text.secondary}>
            Sorted by the rate each store pays on supplements.
            {typed ? ` Estimates use the price you typed (${formatINR(typed)}).` : ''}
          </Text>
          {ratesLoading ? (
            <View style={{ gap: spacing[12], paddingTop: spacing[12] }}>
              <SkeletonBlock width="100%" height={spacing[64]} radius={radius.lg} />
              <SkeletonBlock width="100%" height={spacing[64]} radius={radius.lg} />
            </View>
          ) : ratesFailed ? (
            <InlineMessage
              tone="warning"
              title="Couldn’t load cashback rates"
              message="Label facts and ₹ per gram are still accurate. Stores show up once rates load."
              primaryActionLabel="Try again"
              onPrimaryAction={() => refetch()}
              style={{ marginTop: spacing[12] }}
            />
          ) : (
            <View
              style={{
                marginTop: spacing[12],
                paddingHorizontal: spacing[16],
                borderRadius: radius.xl,
                backgroundColor: colors.surface.default,
                ...elevation.light.sm,
              }}
            >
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
                  rateShare={shares.get(r.slug)}
                  note={r.note}
                  onShopAndEarn={r.cashbackUrl ? () => shop(r) : undefined}
                  onSeeRates={() => navigation.navigate('Store', { slug: r.slug })}
                />
              </View>
            ))}
            </View>
          )}
          <Pressable
            accessibilityRole="link"
            onPress={() => navigation.navigate('AllStores')}
            hitSlop={spacing[12]}
            style={{ paddingTop: spacing[12] }}
          >
            <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
              See all stores
            </Text>
          </Pressable>
        </View>

        {/* Check your tub */}
        <View style={{ marginTop: spacing[8], backgroundColor: colors.surface.default, padding: spacing[16] }}>
          <CheckTubCard brand={brand} />
        </View>

        {/* Similar products */}
        {similar.length > 0 ? (
          <View style={{ marginTop: spacing[8], backgroundColor: colors.surface.default, paddingVertical: spacing[16], gap: spacing[12] }}>
            <Text
              variant="heading18SemiBold"
              color={colors.text.primary}
              accessibilityRole="header"
              style={{ paddingHorizontal: spacing[16] }}
            >
              Similar products
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={PRODUCT_CARD_RAIL_W + spacing[12]}
              decelerationRate="fast"
              contentContainerStyle={{ paddingHorizontal: spacing[16], gap: spacing[12] }}
            >
              {similar.map((p) => {
                const b = BRANDS.find((x) => x.id === p.brandId);
                const typedP = getTypedPrice(p.id);
                const pg = typedP ? priceBreakdown(typedP, p)?.perGram : undefined;
                return (
                  <ProductCard
                    key={p.id}
                    layout="rail"
                    product={p}
                    brandName={b?.name ?? ''}
                    topRate={topRateForBrand(b, stores)}
                    rateLoading={ratesLoading}
                    perGramText={pg ? formatPerGram(pg) : undefined}
                    onPress={() => navigation.push('Product', { productId: p.id })}
                  />
                );
              })}
            </ScrollView>
          </View>
        ) : null}
        <Text variant="body12Regular" color={colors.text.secondary} style={{ padding: spacing[16] }}>
          ₹ per gram = pack price ÷ {unit} in the pack. Cashback rates are live from CashKaro and can change.
        </Text>
      </Animated.ScrollView>

      <ScrollTopBar scrollY={scrollY} fadeAt={IMAGE_H} withHeader title={product.name} />
      {/* Overlay header */}
      <View style={{ position: 'absolute', top: insets.top, left: 0, right: 0 }}>
        <MastheadHeader
          iconType="solid"
          leading="back"
          trailingGlyph="share"
          onLeadingPress={() => navigation.goBack()}
          onTrailingPress={share}
        />
      </View>

      {/* Sticky Shop & Earn to the store paying the most */}
      {ratesLoading ? (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.surface.default }}>
          <FooterButtons buttons="single" size={52} shadow="on" color="main" primaryLabel="Shop & Earn" primaryDisabled />
        </View>
      ) : best ? (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.surface.default }}>
          <FooterButtons
            buttons="single"
            size={52}
            shadow="on"
            color="main"
            strip="caption"
            stripText={`Opens ${best.name}, the highest cashback for this tub`}
            primaryLabel={`Shop & Earn up to ${best.rateLabel?.split(' ')[0] ?? ''}`.trim()}
            primaryIcon="trailing"
            primaryIconName="chevron-right"
            onPrimary={() => shop(best)}
          />
        </View>
      ) : fallback ? (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.surface.default }}>
          <FooterButtons
            buttons="single"
            size={52}
            shadow="on"
            color="main"
            strip="caption"
            stripText={`${fallback.name} pays cashback, but its supplement rate isn’t listed`}
            primaryLabel={`Shop & Earn at ${fallback.name}`}
            primaryIcon="trailing"
            primaryIconName="chevron-right"
            onPrimary={() => shop(fallback)}
          />
        </View>
      ) : (
        // Never let the footer vanish: say why Shop & Earn isn't available.
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.surface.default }}>
          <FooterButtons
            buttons="single"
            size={52}
            shadow="on"
            color="main"
            strip="caption"
            stripText={ratesFailed ? 'Cashback rates didn’t load' : 'No store pays cashback on this tub right now'}
            primaryLabel="Shop & Earn"
            primaryDisabled
          />
        </View>
      )}
      {clickOutSheets}
    </View>
  );
}
