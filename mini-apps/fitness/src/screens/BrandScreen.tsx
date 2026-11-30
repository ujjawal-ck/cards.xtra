/**
 * BrandScreen — one brand (Figma brand 53:1380 / 53:1536, states 70:7749 …
 * 70:8393, spec §3.4). Product-first:
 *   peach header (logo, name, "{n} products · sold at {m} stores", cashback
 *   pill) · "{brand} products" (row cards) · "Where to buy {brand}" (every
 *   seller at the supplement rate, P0-02 / P1-01; no ₹ estimates here) ·
 *   Check your tub (the brand's own check) · footnote.
 * Rates loading → seller list shimmers; rates failed → inline message there,
 * products and the check still show.
 */
import React, { useMemo, useState } from 'react';
import { View, ScrollView, Image, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Divider, SkeletonBlock, Icon } from '../atoms';
import { ProductCard, WhereToBuyRow, InlineMessage } from '../molecules';
import { Header, ScreenState, CheckTubCard } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, iconSize, elevation, layout, borderWidth } from '../tokens';
import { storeEntry } from '../data/fitnessStores';
import { brandLogo } from '../assets/images/catalog';
import { useFitnessStores } from '../query/useFitnessStores';
import { topRateForBrand, upToCashbackText, sharedRateLine } from '../lib/catalogRates';
import { buildSellerRows, rateShares, type SellerRow } from '../lib/whereToBuy';
import { useWatchedBrands, watchBrand, unwatchBrand, markSeen, setRefill } from '../lib/watchedBrands';
import { useClickOut } from '../lib/useClickOut';
import { analytics, Events } from '../analytics';
import { useCatalog } from '../catalog';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Brand'>;
type Rt = RouteProp<RootStackParamList, 'Brand'>;

/** Brand logo tile in the header (Figma 96 × 72). */
const LOGO_TILE_W = 96;
const LOGO_TILE_H = 72;

/** Brands that are also stores: the header uses the store logo from the API. */
const BRAND_STORE_SLUG: Record<string, string> = {
  muscleblaze: 'muscleblaze-coupon-codes-perks',
  muscletech: 'muscletech-coupon-perks',
  nutrabay: 'nutrabay-coupon-codes-perks',
  'fuel-one': 'fuel-one-coupons-perks',
  truebasics: 'truebasics-coupons-perks',
};

function Section({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ backgroundColor: colors.surface.default, padding: spacing[16], gap: spacing[12] }}>{children}</View>
  );
}

export function BrandScreen() {
  const { brands: BRANDS, products: PRODUCTS } = useCatalog();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const brand = BRANDS.find((b) => b.id === params.brandId);
  const { data: stores, isPending, isError, fetchStatus, refetch } = useFitnessStores();
  // The name is already big in the peach block: the bar shows it only once
  // that block has scrolled away.
  const [showTitle, setShowTitle] = useState(false);
  const { openClickOut, clickOutSheets } = useClickOut();

  const products = useMemo(() => PRODUCTS.filter((p) => p.brandId === brand?.id), [brand]);
  const rows: SellerRow[] = useMemo(() => (brand ? buildSellerRows(brand, stores, null) : []), [brand, stores]);

  const top = topRateForBrand(brand, stores);
  // "Watch this brand": kept on the phone; Home then shows today's best store
  // and says when the rate moved since you last looked.
  const watched = useWatchedBrands();
  const watchedEntry = watched.find((w) => w.brandId === brand?.id);
  const watching = !!watchedEntry;
  const topRate = top && top.unit === 'percent' ? top.value : null;
  React.useEffect(() => {
    // Opening the page counts as seeing the current rate.
    if (brand && watching && stores) void markSeen(brand?.id as string, topRate, top?.storeSlug ?? null);
  }, [watching, stores, topRate, brand?.id, top?.storeSlug]);
  const toggleWatch = () => {
    if (watching) {
      analytics.track(Events.BRAND_UNWATCH, { item_id: brand?.id });
      void unwatchBrand(brand?.id as string);
    } else {
      analytics.track(Events.BRAND_WATCH, { item_id: brand?.id });
      void watchBrand(brand?.id as string, topRate, top?.storeSlug ?? null);
    }
  };

  if (!brand) {
    return (
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1, backgroundColor: colors.background.default }}>
        <StatusBar style="dark" />
        <Header leading="back" title="Brand" onLeadingPress={() => navigation.goBack()} />
        <ScreenState
          title="Brand not found"
          body="Go back and pick another brand."
          actionLabel="Go back"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const shares = useMemo(() => rateShares(rows), [rows]);
  const ratesLoading = !stores && isPending && fetchStatus === 'fetching';
  const ratesFailed = !stores && (isError || fetchStatus === 'paused');
  const paying = rows.filter((r) => r.status !== 'no-cashback').length;
  const multiBrand = rows.some((r) => r.status !== 'no-cashback' && storeEntry(r.slug)?.multiBrand);
  const storeLogo = BRAND_STORE_SLUG[brand.id]
    ? stores?.find((s) => s.slug === BRAND_STORE_SLUG[brand.id])?.logo
    : undefined;
  const local = brandLogo[brand.id];

  const shop = (r: SellerRow) => {
    analytics.track(Events.SELECT_CONTENT, { content_type: 'brand_store', item_id: `${brand.id}:${r.slug}` });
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

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.background.emphasis }}>
        <Header
          leading="back"
          title={showTitle ? brand.name : undefined}
          onLeadingPress={() => navigation.goBack()}
          style={{ backgroundColor: colors.background.emphasis }}
        />
        <ScrollView
          onScroll={(e) => {
            const past = e.nativeEvent.contentOffset.y > spacing[64];
            if (past !== showTitle) setShowTitle(past);
          }}
          scrollEventThrottle={32}
          style={{ backgroundColor: colors.background.muted }}
          contentContainerStyle={{ paddingBottom: spacing[24], gap: spacing[8] }}
        >
          {/* Header block */}
          <View
            style={{
              backgroundColor: colors.background.emphasis,
              paddingHorizontal: spacing[16],
              paddingBottom: spacing[24],
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing[16],
            }}
          >
            <View
              style={{
                width: LOGO_TILE_W,
                height: LOGO_TILE_H,
                borderRadius: radius.xl,
                backgroundColor: colors.surface.default,
                alignItems: 'center',
                justifyContent: 'center',
                padding: spacing[12],
                ...elevation.light.sm,
              }}
            >
              {local || storeLogo ? (
                <Image source={local ?? { uri: storeLogo }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
              ) : (
                <Text variant="heading24Bold" color={colors.action.tertiary.text}>
                  {brand.name.charAt(0)}
                </Text>
              )}
            </View>
            <View style={{ flex: 1, gap: spacing[6] }}>
              <Text variant="heading24Bold" color={colors.text.primary} accessibilityRole="header">
                {brand.name}
              </Text>
              <Text variant="body12Regular" color={colors.text.secondary}>
                {products.length} {products.length === 1 ? 'product' : 'products'}
                {paying > 0 ? ` · sold at ${paying} ${paying === 1 ? 'store' : 'stores'} on GainKaro` : ''}
              </Text>
              {top ? (
                <View
                  style={{
                    alignSelf: 'flex-start',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: spacing[4],
                    paddingHorizontal: spacing[8],
                    paddingVertical: spacing[4],
                    borderRadius: radius.full,
                    backgroundColor: colors.surface.default,
                  }}
                >
                  <Icon name="desc-cashback" size={iconSize[16]} color={colors.cashback.text} />
                  <Text variant="body12SemiBold" color={colors.cashback.text}>
                    {upToCashbackText(top)}
                  </Text>
                </View>
              ) : ratesLoading ? (
                <SkeletonBlock width={spacing[128]} height={spacing[24]} radius={radius.full} />
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: watching }}
                accessibilityLabel={watching ? `Stop watching ${brand.name}` : `Watch ${brand.name}`}
                onPress={toggleWatch}
                style={{
                  alignSelf: 'flex-start',
                  minHeight: layout.hitTarget,
                  paddingHorizontal: spacing[16],
                  justifyContent: 'center',
                  borderRadius: radius.full,
                  borderWidth: borderWidth.thin,
                  borderColor: watching ? colors.action.primary.default : colors.border.default,
                  backgroundColor: watching ? colors.cashback.subtle : colors.surface.default,
                }}
              >
                <Text variant="body14SemiBold" color={watching ? colors.cashback.text : colors.text.primary}>
                  {watching ? '✓ Watching' : 'Watch this brand'}
                </Text>
              </Pressable>
              {watching ? (
                <View style={{ gap: spacing[4] }}>
                  <Text variant="body12Regular" color={colors.text.secondary}>
                    How often do you buy it? We remind you on Home, no account needed.
                  </Text>
                  <View style={{ flexDirection: 'row', gap: spacing[8] }}>
                    {[4, 6, 8].map((w) => {
                      const on = watchedEntry?.refillWeeks === w;
                      return (
                        <Pressable
                          key={w}
                          accessibilityRole="button"
                          accessibilityState={{ selected: on }}
                          onPress={() => void setRefill(brand.id, on ? null : w)}
                          style={{
                            minHeight: layout.hitTarget,
                            paddingHorizontal: spacing[12],
                            justifyContent: 'center',
                            borderRadius: radius.full,
                            borderWidth: borderWidth.thin,
                            borderColor: on ? colors.action.primary.default : colors.border.default,
                            backgroundColor: on ? colors.cashback.subtle : colors.surface.default,
                          }}
                        >
                          <Text variant="body14SemiBold" color={on ? colors.cashback.text : colors.text.primary}>
                            {w} weeks
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ) : null}
            </View>
          </View>

          {/* Products */}
          {products.length > 0 ? (
            <Section>
              <View style={{ gap: spacing[2] }}>
                <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
                  {brand.name} products
                </Text>
                {top ? (
                  // Every product here shares the brand's best rate: say it once.
                  <Text variant="body12SemiBold" color={colors.cashback.text}>
                    {sharedRateLine(top, stores)}
                  </Text>
                ) : null}
              </View>
              <View style={{ gap: spacing[12] }}>
                {products.map((p) => (
                  <View
                    key={p.id}
                    style={{
                      paddingHorizontal: spacing[12],
                      borderRadius: radius.lg,
                      borderWidth: borderWidth.thin,
                      borderColor: colors.border.default,
                    }}
                  >
                    <ProductCard
                      layout="row"
                      product={p}
                      brandName={brand.name}
                      topRate={top}
                      rateLoading={ratesLoading}
                      hideRate={!!top}
                      onPress={() => navigation.navigate('Product', { productId: p.id })}
                    />
                  </View>
                ))}
              </View>
            </Section>
          ) : null}

          {/* Where to buy */}
          <Section>
            <View style={{ gap: spacing[2] }}>
              <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
                Where to buy {brand.name}
              </Text>
              <Text variant="body12Regular" color={colors.text.secondary}>
                Sorted by the rate each store pays on supplements. Pick a product to see your cashback in ₹.
              </Text>
            </View>
            {multiBrand ? (
              <InlineMessage
                tone="info"
                title="Rates can differ by brand"
                message={`Stores that sell many brands may pay a different rate on ${brand.name}. Check the store’s cashback rates and terms before you shop.`}
              />
            ) : null}
            {ratesLoading ? (
              <View style={{ gap: spacing[12] }}>
                <SkeletonBlock width="100%" height={spacing[64]} radius={radius.lg} />
                <SkeletonBlock width="100%" height={spacing[64]} radius={radius.lg} />
              </View>
            ) : ratesFailed ? (
              <InlineMessage
                tone="error"
                title="Couldn’t load stores"
                message="Check your connection and try again."
                primaryActionLabel="Try again"
                onPrimaryAction={() => refetch()}
              />
            ) : paying === 0 ? (
              <Text variant="body14Regular" color={colors.text.secondary}>
                None of the stores that sell {brand.name} pay cashback through GainKaro right now.
              </Text>
            ) : (
              <View>
                <Text variant="body12Regular" color={colors.text.secondary} style={{ paddingBottom: spacing[8] }}>
                  Each bar compares a store's rate with the best one.
                </Text>
                {rows.map((r, i) => (
                  <View key={r.slug}>
                    {i > 0 && rows[i - 1].status === r.status ? <Divider style="solid" /> : null}
                    {i > 0 && rows[i - 1].status !== r.status ? (
                      // A new group: the rows below do not rank on the bars above.
                      <Text variant="body14SemiBold" color={colors.text.secondary} style={{ paddingTop: spacing[16] }}>
                        {r.status === 'rate-unknown'
                          ? 'Cashback applies here, but the rate depends on the product'
                          : 'No cashback today'}
                      </Text>
                    ) : null}
                    <WhereToBuyRow
                      storeName={r.name}
                      logo={r.logo}
                      status={r.status}
                      rateLabel={r.rateLabel}
                      boostedFrom={r.boostedFrom}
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
          </Section>

          {/* Check your tub */}
          <Section>
            <CheckTubCard brand={brand} />
          </Section>

          <Text variant="body12Regular" color={colors.text.secondary} style={{ paddingHorizontal: spacing[16], paddingTop: spacing[8] }}>
            Cashback rates are live from CashKaro.
          </Text>
        </ScrollView>
      </SafeAreaView>
      {clickOutSheets}
    </View>
  );
}
