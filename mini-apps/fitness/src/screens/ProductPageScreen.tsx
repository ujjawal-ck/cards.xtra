/**
 * ProductPageScreen — one product from the product feed: images, price with
 * the struck MRP, the cashback its store pays (live CashKaro payload), the
 * price after cashback, price history only when it can be trusted, real bank
 * offers and the listed specs. One primary action: Shop & Earn, which goes
 * through useClickOut (tracked). Until CashKaro confirms product deep links
 * the tracked link opens the store, so the screen says so and names what to
 * search for. Every figure carries its source and age; none is invented.
 */
import React from 'react';
import { View, ScrollView, Image, Pressable, useWindowDimensions } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text, SkeletonBlock } from '../atoms';
import { ScreenState } from '../organisms';
import { MastheadHeader } from '../organisms/MastheadHeader';
import { ScrollTopBar, useScrollY } from '../organisms/ScrollTopBar';
import { FooterButtons } from '../organisms/FooterButtons';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, borderWidth, layout, elevation } from '../tokens';
import { Animated } from 'react-native';
import { useProductDetail, useProductHistory } from '../query/useProducts';
import { useFitnessStores } from '../query/useFitnessStores';
import { productCashback, priceAfterCashback } from '../lib/productCashback';
import { priceStats } from '../lib/priceHistory';
import { formatINR } from '../lib/money';
import { priceAge } from '../lib/priceAge';
import { tryOpenUrl } from '../lib/openUrl';
import { useClickOut } from '../lib/useClickOut';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ProductPage'>;
type Rt = RouteProp<RootStackParamList, 'ProductPage'>;

const IMAGE_H = 320;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: spacing[8], paddingHorizontal: spacing[16] }}>
      <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

export function ProductPageScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { scrollY, onScroll } = useScrollY();
  const detail = useProductDetail(params.id);
  const history = useProductHistory(params.id);
  const { data: stores } = useFitnessStores();
  const { openClickOut, clickOutSheets } = useClickOut();

  const p = detail.data;
  const cashback = p ? productCashback(p, stores) : null;
  const after = p && cashback ? priceAfterCashback(p.price, cashback) : null;
  const stats = history.data ? priceStats(history.data) : null;
  const age = priceAge(p?.scrapedAt);

  if (detail.isError || (detail.isSuccess && !p)) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background.muted, paddingTop: insets.top }}>
        <StatusBar style="dark" />
        <ScreenState
          title="Couldn’t load this product"
          body="It may no longer be listed."
          actionLabel="Try again"
          onAction={() => detail.refetch()}
          secondaryActionLabel="Go back"
          onSecondaryAction={() => navigation.goBack()}
        />
      </View>
    );
  }

  const shop = () => {
    if (!p || !cashback) return;
    if (cashback.status === 'no-cashback') return;
    void openClickOut({
      kind: 'store',
      url: cashback.store.cashbackUrl,
      slug: cashback.store.slug,
      name: cashback.store.name,
      logo: cashback.store.logo,
      offerLine: `Cashback on ${cashback.store.name}`,
      rateLabel: cashback.status === 'cashback' ? cashback.rateText : undefined,
    });
  };

  const canShop = !!p && cashback && cashback.status !== 'no-cashback' && !!cashback.store.cashbackUrl;
  const primaryLabel = !p
    ? 'Shop & Earn'
    : cashback?.status === 'cashback'
      ? `Shop & Earn · ${cashback.rateText}`
      : cashback?.status === 'rate-unknown'
        ? `Shop & Earn at ${cashback.store.name}`
        : 'Shop & Earn';
  const strip = !p
    ? undefined
    : cashback?.status === 'cashback' || cashback?.status === 'rate-unknown'
      ? `Opens ${cashback.store.name} with cashback on. Search for: ${p.name.slice(0, 48)}`
      : `No cashback on ${p.partner} today`;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
      <StatusBar style="dark" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: layout.stickyFooterInset + insets.bottom, gap: spacing[24] }}
      >
        <View style={{ height: IMAGE_H + insets.top, backgroundColor: colors.surface.default }}>
          {detail.isPending ? (
            <SkeletonBlock width="100%" height={IMAGE_H + insets.top} radius={0} />
          ) : p && p.images.length > 0 ? (
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
              {p.images.map((uri) => (
                <Image
                  key={uri}
                  source={{ uri }}
                  accessibilityIgnoresInvertColors
                  style={{ width, height: IMAGE_H + insets.top, paddingTop: insets.top }}
                  resizeMode="contain"
                />
              ))}
            </ScrollView>
          ) : (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background.emphasis }}>
              <Text variant="display40ExtraBold" color={colors.action.tertiary.text}>
                {(p?.brand || p?.name || '').charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        <View style={{ paddingHorizontal: spacing[16], gap: spacing[8] }}>
          {p ? (
            <>
              <Text variant="body12Regular" color={colors.text.secondary}>
                {p.brand || p.partner} · sold on {p.partner}
              </Text>
              <Text variant="heading22Bold" color={colors.text.primary}>
                {p.name}
              </Text>
              <Text variant="body12Regular" color={colors.text.secondary}>
                {[p.netQuantity.raw, p.rating ? `★ ${p.rating} (${p.ratingCount ?? 0})` : null, p.seller ? `Seller: ${p.seller}` : null]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing[8], paddingTop: spacing[8] }}>
                <Text variant="display32Bold" color={colors.text.primary}>
                  {p.price !== null ? formatINR(p.price) : 'Price not available'}
                </Text>
                {p.mrp && p.price !== null && p.mrp > p.price ? (
                  <Text variant="body14Regular" color={colors.text.secondary} style={{ textDecorationLine: 'line-through' }}>
                    {formatINR(p.mrp)}
                  </Text>
                ) : null}
              </View>
              {cashback?.status === 'cashback' ? (
                <View
                  style={{
                    padding: spacing[12],
                    borderRadius: radius.lg,
                    backgroundColor: colors.cashback.subtle,
                    gap: spacing[2],
                  }}
                >
                  <Text variant="body16SemiBold" color={colors.cashback.text}>
                    {cashback.rateText} cashback at {cashback.store.name}
                  </Text>
                  <Text variant="body12Regular" color={colors.text.secondary}>
                    {cashback.estimate !== null ? `About ${formatINR(cashback.estimate)} back (est., rounded down)` : 'Estimate needs a price'}
                    {after !== null ? ` · ${formatINR(after)} after cashback, if confirmed` : ''}
                    {cashback.condition ? ` · ${cashback.condition}` : ''}
                  </Text>
                </View>
              ) : cashback?.status === 'rate-unknown' ? (
                <Text variant="body14Regular" color={colors.text.secondary}>
                  Cashback applies at {cashback.store.name}, but its rate varies by product. {cashback.note}.
                </Text>
              ) : (
                <Text variant="body14Regular" color={colors.text.secondary}>
                  CashKaro pays no cashback on {p.partner} today. You can still view the product on the store.
                </Text>
              )}
              <Text variant="body12Regular" color={colors.text.secondary}>
                {age.label ? `${age.label} on ${p.partner}. ` : ''}
                {age.stale ? 'The store may have changed it, so check the price there. ' : ''}
                Cashback is confirmed by the store after the return period.
              </Text>
              {stats?.isLowest30 ? (
                <Text variant="body12SemiBold" color={colors.feedback.success.text}>
                  Lowest price in the last 30 days ({stats.readings} readings)
                </Text>
              ) : null}
              {stats?.enoughToDraw && stats.low !== null && stats.high !== null ? (
                <Text variant="body12Regular" color={colors.text.secondary}>
                  Last 30 days: {formatINR(stats.low)} to {formatINR(stats.high)}
                </Text>
              ) : null}
            </>
          ) : (
            <View style={{ gap: spacing[8] }} accessibilityState={{ busy: true }}>
              <SkeletonBlock width="40%" height={spacing[16]} />
              <SkeletonBlock width="90%" height={spacing[32]} />
              <SkeletonBlock width="50%" height={spacing[40]} />
            </View>
          )}
        </View>

        {p && p.offers.length > 0 ? (
          <Section title="Offers on the store">
            <View style={{ borderRadius: radius.xl, backgroundColor: colors.surface.default, paddingHorizontal: spacing[16], ...elevation.light.sm }}>
              {p.offers.map((o, i) => (
                <View
                  key={`${o.text}-${i}`}
                  style={{
                    paddingVertical: spacing[12],
                    borderTopWidth: i === 0 ? 0 : borderWidth.thin,
                    borderTopColor: colors.border.subtle3,
                  }}
                >
                  <Text variant="body14Regular" color={colors.text.primary}>
                    {o.text}
                  </Text>
                </View>
              ))}
            </View>
          </Section>
        ) : null}

        {p && Object.keys(p.specs).length > 0 ? (
          <Section title="As listed by the seller">
            <View style={{ borderRadius: radius.xl, backgroundColor: colors.surface.default, padding: spacing[16], gap: spacing[8], ...elevation.light.sm }}>
              {Object.entries(p.specs).flatMap(([group, rows]) =>
                Object.entries(rows)
                  .slice(0, 8)
                  .map(([k, v]) => (
                    <View key={`${group}-${k}`} style={{ flexDirection: 'row', gap: spacing[12] }}>
                      <Text variant="body12Regular" color={colors.text.secondary} style={{ flex: 1 }}>
                        {k}
                      </Text>
                      <Text variant="body12SemiBold" color={colors.text.primary} style={{ flex: 2 }}>
                        {v}
                      </Text>
                    </View>
                  )),
              )}
            </View>
          </Section>
        ) : null}

        {p?.sourceUrl ? (
          <View style={{ paddingHorizontal: spacing[16] }}>
            <Pressable accessibilityRole="link" onPress={() => void tryOpenUrl(p.sourceUrl)} hitSlop={spacing[12]}>
              <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
                View on {p.partner} (no cashback)
              </Text>
            </Pressable>
          </View>
        ) : null}
      </Animated.ScrollView>

      <ScrollTopBar scrollY={scrollY} fadeAt={IMAGE_H} withHeader title={p?.name} />
      <View style={{ position: 'absolute', top: insets.top, left: 0, right: 0 }}>
        <MastheadHeader iconType="solid" leading="back" onLeadingPress={() => navigation.goBack()} />
      </View>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.surface.default }}>
        <FooterButtons
          buttons="single"
          size={52}
          shadow="on"
          color="main"
          strip={strip ? 'caption' : 'none'}
          stripText={strip}
          primaryLabel={primaryLabel}
          primaryIcon="trailing"
          primaryIconName="chevron-right"
          primaryDisabled={!canShop}
          onPrimary={shop}
        />
      </View>
      {clickOutSheets}
    </View>
  );
}
