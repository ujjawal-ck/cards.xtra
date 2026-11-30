/**
 * HomeScreen — product-first Home (Figma o8xUCUVFEovY4X9hNxTAkc, home/default
 * 39:2, signed-in 81:5303, loading 64:2066, rates-error 64:2295, offline
 * 64:2546 / 79:10136; spec gainkaro-figma-vs-app.md §3.1; decision F10).
 *
 * Top → bottom: Saffron masthead with the hero image and search; "How
 * cashback works" for guests, or the earnings strip when signed in; Shop by
 * category; Popular protein rail; Creatine list; Your fitness tools; Shop by
 * brand; footnote.
 *
 * Data rules:
 *   - Products and brands are the static catalogue: they always render, even
 *     offline or while rates load.
 *   - Cashback lines come only from live rates (`useFitnessStores`), at the
 *     supplement rate (P0-02). Loading → the slot shimmers; failed or offline
 *     → no cashback line and an inline message. Never ₹0, never "no stores".
 *   - No prices anywhere (decision 6): ₹ per gram appears only after the user
 *     types a price in the calculator.
 *   - Not shown yet: the notifications bell (no push, spec C24) and "Your
 *     stores" (no click-out log yet; the section is hidden when empty).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Animated, View, ScrollView, Pressable, Image, RefreshControl, useWindowDimensions } from 'react-native';
import { ScrollTopBar, useScrollY } from '../organisms/ScrollTopBar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';

import { Text, Icon, SkeletonBlock, RemoteImage } from '../atoms';
import { ProductCard, PRODUCT_CARD_RAIL_W, InlineMessage } from '../molecules';
import { BrandRateBars } from '../organisms/BrandRateBars';
import { ShelfChips } from '../organisms/ShelfChips';
import { StatusCard } from '../organisms/StatusCard';
import { MyBrands, type MyBrandRow } from '../organisms/MyBrands';
import { useWatchedBrands, rateChange, watchBrand, refillDaysLeft } from '../lib/watchedBrands';
import { homeStatus } from '../lib/homeStatus';
import { useOrders } from '../query/useOrders';
import { useEarnings as useEarningsForStatus } from '../query/useEarnings';
import { usePaymentInfo } from '../query/usePaymentInfo';
import { DEFAULT_MINIMUM_WITHDRAWAL } from '../lib/amountBucket';
import { useShelves } from '../query/useProducts';
import type { BrandRateBarRow } from '../organisms/BrandRateBars';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { useFloatingNavClearance } from '../navigation/floatingNav';
import { colors, spacing, radius, borderWidth, iconSize, elevation, gradients, mediaSize, opacity, motion } from '../tokens';
import { catalogImages, categoryImage, brandLogo } from '../assets/images/catalog';
import { useFitnessStores } from '../query/useFitnessStores';
import { useEarnings } from '../query/useEarnings';
import { useAuth } from '../auth/AuthContext';
import { loadHowItWorksDismissed, markHowItWorksDismissed } from '../auth/tokenStore';
import { useIsOffline } from '../lib/network';
import { clockTime } from '../lib/clockTime';
import { relativeDay } from '../lib/formatDate';
import { loadClickOutLog, type ClickOutVisit } from '../lib/clickOutStore';
import { topRateForBrand, sharedRate, sharedRateLine, rateText } from '../lib/catalogRates';
import type { Brand, Product, ProductType } from '../data/catalog/types';
import type { FitnessStore } from '../api/fitnessStoresMapper';
import { analytics, Events } from '../analytics';
import { useCatalog } from '../catalog';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

/** Hero band height (Figma 360 × 240). */
const HERO_H = 168;
/** Saffron fade over the top of the hero image (Figma 110). */
const HERO_FADE_H = 110;
/** Search bar height (DS searchbar). */
const SEARCH_H = 48;
/** Category circle (Figma 72). */
const CATEGORY_D = 72;
/** Brand logo tile (Figma 96 × 52). */
const BRAND_TILE_W = 96;
const BRAND_TILE_H = 52;
const BRAND_LOGO_W = 74;
const BRAND_LOGO_H = 32;
/** "Your stores" shows the 6 most recent visits. */
const YOUR_STORES_MAX = 6;
/** "Your stores" tile width. */
const YOUR_STORE_W = 140;
/** Products shown on Home rails. */
const RAIL_MAX = 8;
const CREATINE_MAX = 3;

const CATEGORIES: { type: ProductType; label: string }[] = [
  { type: 'whey', label: 'Whey' },
  { type: 'isolate', label: 'Isolate' },
  { type: 'plant', label: 'Plant protein' },
  { type: 'creatine', label: 'Creatine' },
];

/** Brands that are also CashKaro stores: Home shows the store logo the API returns. */
const BRAND_STORE_SLUG: Record<string, string> = {
  muscleblaze: 'muscleblaze-coupon-codes-perks',
  muscletech: 'muscletech-coupon-perks',
  nutrabay: 'nutrabay-coupon-codes-perks',
  'fuel-one': 'fuel-one-coupons-perks',
  truebasics: 'truebasics-coupons-perks',
};


function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: spacing[16],
        paddingHorizontal: spacing[16],
      }}
    >
      <View style={{ flex: 1, gap: spacing[2] }}>
        <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text variant="body12Regular" color={colors.text.secondary}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${actionLabel}: ${title}`}
          onPress={onAction}
          hitSlop={spacing[12]}
        >
          <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function HowCashbackWorks({ onDismiss }: { onDismiss: () => void }) {
  const { fontScale } = useWindowDimensions();
  const stacked = fontScale >= 1.15;
  const steps = [
    'Tap Shop & Earn on a product',
    'Your order shows as pending within 72 hours',
    'It confirms after the return period. Withdraw from ₹250',
  ];
  return (
    <View
      style={{
        marginHorizontal: spacing[16],
        padding: spacing[16],
        gap: spacing[12],
        borderRadius: radius.xl,
        backgroundColor: colors.surface.default,
        ...elevation.light.sm,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[12] }}>
        <Text variant="body16SemiBold" color={colors.text.primary} style={{ flex: 1 }} accessibilityRole="header">
          How cashback works
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Got it, hide how cashback works"
          onPress={onDismiss}
          hitSlop={spacing[12]}
        >
          <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
            Got it
          </Text>
        </Pressable>
      </View>
      {/* Three columns as drawn; at large font sizes (≥ 115 %) they stack, so
          step 3 doesn't become a 6-line sliver at 360 dp. */}
      <View style={{ flexDirection: stacked ? 'column' : 'row', gap: stacked ? spacing[12] : spacing[8] }}>
        {steps.map((step, i) => (
          <View
            key={step}
            style={stacked ? { flexDirection: 'row', alignItems: 'center', gap: spacing[12] } : { flex: 1, gap: spacing[6] }}
          >
            <View
              style={{
                width: spacing[24],
                height: spacing[24],
                borderRadius: radius.full,
                backgroundColor: colors.background.emphasis,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text variant="body12SemiBold" color={colors.action.tertiary.text}>
                {i + 1}
              </Text>
            </View>
            <Text variant="body12Regular" color={colors.text.primary} style={stacked ? { flex: 1 } : undefined}>
              {step}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function EarningsStrip({ onPress }: { onPress: () => void }) {
  const { data, isPending, fetchStatus } = useEarnings();
  if (!data && isPending && fetchStatus === 'fetching') {
    return (
      <View style={{ marginHorizontal: spacing[16] }}>
        <SkeletonBlock width="100%" height={spacing[64]} radius={radius.lg} />
      </View>
    );
  }
  if (!data || !data.hasData) return null;
  const confirmed = data.combined;
  const pending = data.pendingTotal;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${confirmed} confirmed, ${pending} pending. Open Earnings`}
      onPress={onPress}
      style={({ pressed }) => ({
        marginHorizontal: spacing[16],
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing[12],
        padding: spacing[16],
        borderRadius: radius.lg,
        borderWidth: borderWidth.thin,
        borderColor: colors.border.default,
        backgroundColor: pressed ? colors.action.tertiary.hover : colors.surface.default,
        transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
      })}
    >
      <View
        style={{
          width: spacing[40],
          height: spacing[40],
          borderRadius: radius.full,
          backgroundColor: colors.feedback.success.subtle,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="wallet-outline" size={iconSize[20]} color={colors.feedback.success.text} />
      </View>
      <Text variant="body16SemiBold" color={colors.text.primary} style={{ flex: 1 }}>
        {confirmed} confirmed · {pending} pending
      </Text>
      <Icon name="chevron-right" size={iconSize[24]} color={colors.icon.actions} />
    </Pressable>
  );
}

function ToolCard({
  image,
  title,
  body,
  linkLabel,
  background,
  onPress,
}: {
  image: number;
  title: string;
  body: string;
  linkLabel: string;
  background: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${body}. ${linkLabel}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        padding: spacing[12],
        gap: spacing[8],
        borderRadius: radius.xl,
        backgroundColor: background,
        opacity: pressed ? opacity[80] : 1,
        transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
      })}
    >
      <Image
        source={image}
        style={{ width: mediaSize[64], height: mediaSize[64], borderRadius: radius.lg }}
        resizeMode="cover"
      />
      <Text variant="body16SemiBold" color={colors.text.primary}>
        {title}
      </Text>
      <Text variant="body12Regular" color={colors.text.secondary}>
        {body}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[4] }}>
        <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
          {linkLabel}
        </Text>
        <Icon name="chevron-right" size={iconSize[16]} color={colors.action.tertiary.text} />
      </View>
    </Pressable>
  );
}

function BrandTile({ brand, logoUri, onPress }: { brand: Brand; logoUri?: string; onPress: () => void }) {
  const local = brandLogo[brand.id];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${brand.name}: where to buy`}
      onPress={onPress}
      style={({ pressed }) => ({
        width: BRAND_TILE_W,
        height: BRAND_TILE_H,
        borderRadius: radius.lg,
        borderWidth: borderWidth.thin,
        borderColor: colors.border.default,
        backgroundColor: pressed ? colors.action.tertiary.hover : colors.surface.default,
        transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing[8],
      })}
    >
      {local || logoUri ? (
        <Image
          source={local ?? { uri: logoUri }}
          style={{ width: BRAND_LOGO_W, height: BRAND_LOGO_H }}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
      ) : (
        <Text variant="body12SemiBold" color={colors.text.primary} align="center">
          {brand.name}
        </Text>
      )}
    </Pressable>
  );
}

/** Signed-in "Your stores" rail (Figma 81:5303): recent click-outs. */
function YourStores({
  visits,
  stores,
  onOpen,
}: {
  visits: ClickOutVisit[];
  stores: FitnessStore[] | undefined;
  onOpen: (slug: string) => void;
}) {
  if (visits.length === 0) return null;
  return (
    <View style={{ gap: spacing[12] }}>
      <SectionHeader title="Your stores" subtitle="Stores you visited through GainKaro" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: spacing[16], gap: spacing[12] }}
      >
        {visits.map((v) => {
          const live = stores?.find((s) => s.slug === v.slug);
          const logo = live?.logo ?? v.logo;
          // Only a rate whose own wording covers supplements; a headline that is
          // for one brand ("Hyuga Brand Products") is not shown as the store's rate.
          const rate = live
            ? live.supplementRate === null
              ? 'Rate varies by product'
              : live.supplementRateCategory
                ? `${live.supplementRateText} on ${live.supplementRateCategory}`
                : `${live.supplementRateText} cashback`
            : null;
          return (
            <Pressable
              key={v.slug}
              accessibilityRole="button"
              accessibilityLabel={`${v.name}${rate ? `, ${rate}` : ''}`}
              onPress={() => onOpen(v.slug)}
              style={({ pressed }) => ({
                width: YOUR_STORE_W,
                padding: spacing[12],
                gap: spacing[8],
                borderRadius: radius.lg,
                borderWidth: borderWidth.thin,
                borderColor: colors.border.default,
                backgroundColor: pressed ? colors.action.tertiary.hover : colors.surface.default,
                transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
              })}
            >
              <View
                style={{
                  height: mediaSize[48],
                  borderRadius: radius.sm,
                  backgroundColor: colors.background.muted,
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: spacing[8],
                }}
              >
                {logo ? (
                  <RemoteImage source={{ uri: logo }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
                ) : (
                  <Text variant="heading20Bold" color={colors.text.secondary}>
                    {v.name.charAt(0)}
                  </Text>
                )}
              </View>
              <Text variant="body14SemiBold" color={colors.text.primary}>
                {v.name}
              </Text>
              {rate ? (
                <Text variant="body12SemiBold" color={colors.cashback.text}>
                  {rate}
                </Text>
              ) : null}
              <Text variant="body12Regular" color={colors.text.secondary}>
                Visited {relativeDay(v.at).replace(/^Today$/, 'today').replace(/^Yesterday$/, 'yesterday')}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function HomeScreen() {
  const { brands: BRANDS, products: PRODUCTS, brandById } = useCatalog();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { scrollY, onScroll } = useScrollY();
  const bottomClearance = useFloatingNavClearance();
  const { status } = useAuth();
  const offline = useIsOffline();
  const {
    data: stores,
    isPending,
    isError,
    fetchStatus,
    dataUpdatedAt,
    refetch,
    isRefetching,
  } = useFitnessStores();

  const [stripDismissed, setStripDismissed] = useState(true);
  // "Your stores": this phone's recent Shop & Earn visits (newest first).
  const [visits, setVisits] = useState<ClickOutVisit[]>([]);
  useFocusEffect(
    useCallback(() => {
      loadClickOutLog().then((log) => setVisits(log.slice(0, YOUR_STORES_MAX)));
    }, []),
  );
  useEffect(() => {
    loadHowItWorksDismissed().then(setStripDismissed);
  }, []);

  const rateLoading = !stores && isPending && fetchStatus === 'fetching';
  const noRatesOffline = !stores && (fetchStatus === 'paused' || (offline && !isPending));
  const ratesFailed = !stores && isError && !noRatesOffline;

  const rateFor = useMemo(() => {
    const cache = new Map<string, ReturnType<typeof topRateForBrand>>();
    return (product: Product) => {
      if (!cache.has(product.brandId)) {
        cache.set(product.brandId, topRateForBrand(brandById.get(product.brandId), stores));
      }
      return cache.get(product.brandId) ?? null;
    };
  }, [stores]);

  const { data: shelves } = useShelves();

  // "Your brands": watched brands with today's best store and any rate change.
  const watched = useWatchedBrands();
  const myBrandRows = useMemo<MyBrandRow[]>(
    () =>
      watched.flatMap((w) => {
        const b = brandById.get(w.brandId);
        if (!b) return [];
        const rate = topRateForBrand(b, stores);
        const pct = rate && rate.unit === 'percent' ? rate.value : null;
        return [
          {
            brandId: b.id,
            brandName: b.name,
            storeName: (rate && stores?.find((s) => s.slug === rate.storeSlug)?.name) || '',
            rateText: rate ? rateText(rate) : null,
            change: stores ? rateChange(w.seenRate, pct) : { kind: 'unknown' as const },
            refillDays: refillDaysLeft(w),
          },
        ];
      }),
    [watched, stores, brandById],
  );

  // The one status line for a signed-in user (lib/homeStatus): late order,
  // money ready, tracked order, or a store visit we are watching.
  const ordersQ = useOrders();
  const earningsQ = useEarningsForStatus();
  const paymentQ = usePaymentInfo();
  const statusLine = useMemo(
    () =>
      status === 'authenticated'
        ? homeStatus({
            orders: ordersQ.data ?? [],
            confirmed: earningsQ.data?.withdrawableKnown ? earningsQ.data.combinedNum : null,
            minimum: paymentQ.data?.paymentThreshold || DEFAULT_MINIMUM_WITHDRAWAL,
            visits,
          })
        : null,
    [status, ordersQ.data, earningsQ.data, paymentQ.data, visits],
  );

  // One row per brand with a live percent rate, best first (max 5).
  const brandBars = useMemo<BrandRateBarRow[]>(() => {
    const out: BrandRateBarRow[] = [];
    for (const b of BRANDS) {
      const rate = topRateForBrand(b, stores);
      if (!rate || rate.unit !== 'percent') continue;
      const storeName = stores?.find((s) => s.slug === rate.storeSlug)?.name ?? '';
      out.push({ brandId: b.id, brandName: b.name, storeName, rate, rateText: rateText(rate) });
    }
    return out.sort((a, b) => b.rate.value - a.rate.value).slice(0, 5);
  }, [stores]);

  const proteinRail = useMemo(
    () =>
      PRODUCTS.filter((p) => p.type !== 'creatine')
        .sort((a, b) => b.activePerServingGrams - a.activePerServingGrams)
        .slice(0, RAIL_MAX),
    [],
  );
  const creatine = useMemo(() => PRODUCTS.filter((p) => p.type === 'creatine').slice(0, CREATINE_MAX), []);
  // One shared rate per list goes in the header instead of on every card.
  const proteinShared = useMemo(() => sharedRate(proteinRail.map(rateFor)), [rateFor, proteinRail]);
  const creatineShared = useMemo(() => sharedRate(creatine.map(rateFor)), [rateFor, creatine]);
  const storeLogo = useMemo(() => {
    const bySlug = new Map((stores ?? []).map((s: FitnessStore) => [s.slug, s.logo]));
    return (brandId: string) => {
      const slug = BRAND_STORE_SLUG[brandId];
      return slug ? bySlug.get(slug) : undefined;
    };
  }, [stores]);
  const brands = useMemo(
    () =>
      [...BRANDS].sort((a, b) => {
        const la = brandLogo[a.id] || BRAND_STORE_SLUG[a.id] ? 0 : 1;
        const lb = brandLogo[b.id] || BRAND_STORE_SLUG[b.id] ? 0 : 1;
        return la - lb;
      }),
    [],
  );

  const openProduct = (p: Product) => {
    analytics.track(Events.SELECT_CONTENT, { content_type: 'product', item_id: p.id });
    navigation.navigate('Product', { productId: p.id });
  };
  const openCategory = (type?: ProductType) => {
    analytics.track(Events.SELECT_CONTENT, { content_type: 'category', item_id: type ?? 'all' });
    navigation.navigate('ProductListing', { category: type ?? 'all' });
  };
  const dismissStrip = () => {
    setStripDismissed(true);
    markHowItWorksDismissed().catch(() => undefined);
  };

  const ratesMessage = noRatesOffline ? (
    <InlineMessage
      tone="warning"
      title="You’re offline"
      message="Connect to see live rates. Products and ₹ per gram still work."
      primaryActionLabel="Try again"
      onPrimaryAction={() => refetch()}
      style={{ marginHorizontal: spacing[16] }}
    />
  ) : ratesFailed ? (
    <InlineMessage
      tone="warning"
      title="Couldn’t load cashback rates"
      message="Products and ₹ per gram are still accurate. Cashback shows up once rates load."
      primaryActionLabel="Try again"
      onPrimaryAction={() => refetch()}
      style={{ marginHorizontal: spacing[16] }}
    />
  ) : null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
      <StatusBar style="dark" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomClearance, gap: spacing[24] }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => refetch()}
            progressViewOffset={insets.top}
            tintColor={colors.action.primary.default}
            colors={[colors.action.primary.default]}
          />
        }
      >
        {/* 1. Masthead */}
        <View style={{ backgroundColor: colors.action.primary.default, paddingTop: insets.top }}>
          <View style={{ paddingHorizontal: spacing[16], paddingTop: spacing[8] }}>
            <Text variant="heading22Bold" color={colors.text.primary} accessibilityRole="header">
              GainKaro
            </Text>
            <Text variant="caption10Medium" color={colors.text.primary}>
              powered by CashKaro
            </Text>
          </View>
          <View style={{ paddingHorizontal: spacing[16], paddingTop: spacing[16], gap: spacing[6] }}>
            <Text variant="heading28Bold" color={colors.text.primary}>
              Same brand. Different cashback.
            </Text>
            <Text variant="body14Regular" color={colors.text.primary}>
              See which store pays most for your brand, before you buy
            </Text>
          </View>
          <View style={{ height: HERO_H, marginTop: spacing[8] }}>
            <Image
              source={catalogImages.hero}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
              accessibilityIgnoresInvertColors
            />
            <LinearGradient
              {...gradients.heroFade}
              pointerEvents="none"
              style={{ position: 'absolute', top: 0, left: 0, right: 0, height: HERO_FADE_H }}
            />
            <Pressable
              accessibilityRole="search"
              accessibilityLabel="Search products, brands, stores"
              onPress={() => navigation.navigate('Search')}
              style={({ pressed }) => ({
                position: 'absolute',
                left: spacing[16],
                right: spacing[16],
                bottom: spacing[16],
                height: SEARCH_H,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing[12],
                paddingHorizontal: spacing[16],
                borderRadius: radius.lg,
                borderWidth: borderWidth.thin,
                borderColor: colors.border.subtle3,
                backgroundColor: pressed ? colors.action.tertiary.hover : colors.surface.default,
        transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
                ...elevation.light.md,
              })}
            >
              <Icon name="search-outline" size={iconSize[24]} color={colors.icon.actions} />
              <Text variant="body14Regular" color={colors.text.secondary}>
                Search products, brands, stores
              </Text>
            </Pressable>
          </View>
        </View>

        {offline && stores && dataUpdatedAt ? (
          <InlineMessage
            tone="warning"
            title="You’re offline. Connect to see live rates."
            message={`Rates last updated ${clockTime(dataUpdatedAt)}`}
            style={{ marginHorizontal: spacing[16] }}
          />
        ) : null}

        {/* 2–3. Guest strip / signed-in earnings */}
        {status === 'unauthenticated' && !stripDismissed ? <HowCashbackWorks onDismiss={dismissStrip} /> : null}
        {status === 'authenticated' ? (
          <>
            <StatusCard
              status={statusLine}
              onAction={(s) => {
                analytics.track(Events.STATUS_CARD_ACTION, { kind: s.kind });
                return s.action === 'store' && s.storeSlug
                  ? navigation.navigate('Store', { slug: s.storeSlug })
                  : s.action === 'orders'
                    ? navigation.navigate('OrdersList')
                    : navigation.navigate('MainTabs', { screen: 'Earnings' });
              }}
            />
            {statusLine ? null : (
              <EarningsStrip onPress={() => navigation.navigate('MainTabs', { screen: 'Earnings' })} />
            )}
          </>
        ) : null}

        {ratesMessage}

        <MyBrands
          suggestions={brandBars.slice(0, 6).map((r) => ({ brandId: r.brandId, brandName: r.brandName }))}
          onWatch={(id) => {
            const b = brandBars.find((r) => r.brandId === id);
            analytics.track(Events.BRAND_WATCH, { item_id: id, surface: 'home_picker' });
            void watchBrand(id, b && b.rate.unit === 'percent' ? b.rate.value : null, b?.rate.storeSlug ?? null);
          }}
          rows={myBrandRows}
          onPressBrand={(id) => {
            analytics.track(Events.MY_BRAND_OPEN, { item_id: id, rate_change: myBrandRows.find((r) => r.brandId === id)?.change.kind });
            navigation.navigate('Brand', { brandId: id });
          }}
        />

        {/* 3b. Best cashback by brand: live rate at the best store, shared scale */}
        <BrandRateBars rows={brandBars} onPressBrand={(id) => navigation.navigate('Brand', { brandId: id })} />

        {/* 3a. Shop by shelf: only shelves the product feed actually holds */}
        <ShelfChips
          shelves={shelves ?? []}
          onPressShelf={(s) => navigation.navigate('Shelf', { shelf: s.id, label: s.label })}
        />


        {/* Stores you went through, below the decisions */}
        {status === 'authenticated' ? (
          <YourStores visits={visits} stores={stores} onOpen={(slug) => navigation.navigate('Store', { slug })} />
        ) : null}

        {/* 4. Shop by category */}
        <View style={{ backgroundColor: colors.background.emphasis, paddingVertical: spacing[16], gap: spacing[12] }}>
          <SectionHeader title="Shop by category" actionLabel="View all" onAction={() => openCategory()} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            accessibilityRole="list"
            contentContainerStyle={{ paddingHorizontal: spacing[16], gap: spacing[12] }}
          >
            {CATEGORIES.map((c) => (
              <Pressable
                key={c.type}
                accessibilityRole="button"
                accessibilityLabel={`Shop ${c.label}`}
                onPress={() => openCategory(c.type)}
                style={{ width: CATEGORY_D, alignItems: 'center', gap: spacing[6] }}
              >
                <Image
                  source={categoryImage[c.type]}
                  style={{
                    width: CATEGORY_D,
                    height: CATEGORY_D,
                    borderRadius: radius.full,
                    borderWidth: borderWidth.thin,
                    borderColor: colors.surface.default,
                  }}
                  resizeMode="cover"
                />
                <Text variant="body12Medium" color={colors.text.primary} align="center">
                  {c.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* 5. Popular protein */}
        <View style={{ gap: spacing[12] }}>
          <SectionHeader
            title="Popular protein"
            subtitle={proteinShared ? sharedRateLine(proteinShared, stores) : '₹ per gram of protein'}
            actionLabel="See all"
            onAction={() => openCategory()}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={PRODUCT_CARD_RAIL_W + spacing[12]}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: spacing[16], gap: spacing[12] }}
          >
            {proteinRail.map((p) => (
              <ProductCard
                key={p.id}
                layout="rail"
                product={p}
                brandName={brandById.get(p.brandId)?.name ?? ''}
                topRate={rateFor(p)}
                rateLoading={rateLoading}
                hideRate={!!proteinShared}
                onPress={() => openProduct(p)}
              />
            ))}
          </ScrollView>
        </View>

        {/* 6. Creatine */}
        {creatine.length > 0 ? (
          <View style={{ gap: spacing[12] }}>
            <SectionHeader
              title="Creatine"
              subtitle={creatineShared ? sharedRateLine(creatineShared, stores) : '3 g a day — compare by price per serving'}
              actionLabel="See all"
              onAction={() => openCategory('creatine')}
            />
            <View
              style={{
                marginHorizontal: spacing[16],
                paddingHorizontal: spacing[12],
                borderRadius: radius.xl,
                backgroundColor: colors.surface.default,
                ...elevation.light.sm,
              }}
            >
              {creatine.map((p, i) => (
                <View
                  key={p.id}
                  style={
                    i > 0 ? { borderTopWidth: borderWidth.thin, borderTopColor: colors.border.subtle3 } : undefined
                  }
                >
                  <ProductCard
                    layout="row"
                    product={p}
                    brandName={brandById.get(p.brandId)?.name ?? ''}
                    topRate={rateFor(p)}
                    rateLoading={rateLoading}
                    hideRate={!!creatineShared}
                    onPress={() => openProduct(p)}
                  />
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* 7. Your fitness tools */}
        <View style={{ gap: spacing[12] }}>
          <SectionHeader title="Your fitness tools" />
          <View style={{ flexDirection: 'row', gap: spacing[12], paddingHorizontal: spacing[16] }}>
            <ToolCard
              image={catalogImages.toolCalculator}
              title="Protein ₹ per gram"
              body="Compare tubs by the price you see"
              linkLabel="Open calculator"
              background={colors.surface.emphasis}
              onPress={() => navigation.navigate('ProteinCalculator')}
            />
            <ToolCard
              image={catalogImages.toolCheckTub}
              title="Check your tub"
              body="Each brand’s own authenticity check"
              linkLabel="Pick your brand"
              background={colors.promotional.skyBg}
              onPress={() => navigation.navigate('CheckTub')}
            />
          </View>
        </View>

        {/* 8. Shop by brand */}
        <View style={{ gap: spacing[12] }}>
          <SectionHeader title="Shop by brand" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: spacing[16], gap: spacing[8] }}
          >
            {brands.map((b) => (
              <BrandTile
                key={b.id}
                brand={b}
                logoUri={storeLogo(b.id)}
                onPress={() => {
                  analytics.track(Events.SELECT_CONTENT, { content_type: 'brand', item_id: b.id });
                  navigation.navigate('Brand', { brandId: b.id });
                }}
              />
            ))}
          </ScrollView>
        </View>

        {/* 9. Footnote */}
        <View style={{ flexDirection: 'row', gap: spacing[6], paddingHorizontal: spacing[16] }}>
          <Icon name="clock-outline" size={iconSize[16]} color={colors.icon.features} />
          <Text variant="body12Regular" color={colors.text.secondary} style={{ flex: 1 }}>
            Cashback rates are live from CashKaro and can change; cashback is confirmed by the store after the
            return period.
          </Text>
        </View>
      </Animated.ScrollView>
      <ScrollTopBar scrollY={scrollY} fadeAt={HERO_H} />
    </View>
  );
}
