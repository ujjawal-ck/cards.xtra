/**
 * StoreScreen — one fitness store's cashback page (Figma o8xUCUVFEovY4X9hNxTAkc:
 * store/muscleblaze 45:5881 + 45:4649, store/flipkart 83:6785, loading
 * 69:3542, unavailable 69:3606, offline 81:6940, Shop & Earn unavailable
 * 81:6971, sheets 45:9039 … 69:4413; spec §3.3).
 *
 * Floors, top → bottom: hero (rate headline over the supplements art) ·
 * About · Cashback details · Offer · Important details (only the tiles the
 * API has values for, P1-03) · Important terms · FAQ · Similar stores ·
 * sticky "Shop & Earn {rate}".
 *
 * Rules:
 *   - Store name is always the clean name (P0-03). For a store with
 *     category rates (Flipkart) the page says which rate covers protein and
 *     supplements (P0-02).
 *   - Errors: offline → "You're offline"; HTTP 4xx → "This store isn't
 *     available right now" with Browse stores; anything else → the offline
 *     copy with Try again (P2-08). Loading shows shimmer floors and a disabled
 *     CTA. Never sample content.
 *   - No cashback link → the CTA is disabled and says why (P1-02).
 *   - Shop & Earn goes through useClickOut (login, tips, transition, resume).
 */
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Animated, View, ScrollView, Share, Image, Pressable, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { ScrollTopBar, useScrollY } from '../organisms/ScrollTopBar';
import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';

import { Text, Divider, SkeletonBlock, RemoteImage } from '../atoms';
import {
  MastheadHeader,
  FooterButtons,
  StoreAboutBrand,
  StoreCashbackDetails,
  StoreOfferDetails,
  StoreCashbackTimelines,
  StoreTermsConditions,
  StoreFaq,
  BottomSheet,
  ScreenState,
  Header,
} from '../organisms';
import type { BottomSheetTemplate, BottomSheetBodyProps } from '../organisms';
import { images } from '../assets/images';
import { catalogImages } from '../assets/images/catalog';
import { colors, spacing, radius, borderWidth, layout, motion } from '../tokens';
import { useOfferStore } from '../query/useOffers';
import { useFitnessStores } from '../query/useFitnessStores';
import { storeEntry, storeDisplayName } from '../data/fitnessStores';
import type { FitnessStore } from '../api/fitnessStoresMapper';
import type { TimelineTile } from '../api/offersMapper';
import { ApiError } from '../api/http/errors';
import { useClickOut, type ClickOutTarget } from '../lib/useClickOut';
import { useIsOffline } from '../lib/network';
import { analytics, Events } from '../analytics';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Store'>;
type StoreRoute = RouteProp<RootStackParamList, 'Store'>;

/** Hero band below the overlay header (Figma 296 incl. status bar). */
const HERO_BODY_H = 200;
const SIMILAR_TILE_W = 104;
const SIMILAR_LOGO_H = 40;
const PLAY_LINK = 'https://play.google.com/store/apps/details?id=com.cashkaro.fitness';

/** GainKaro's own Shop & Earn rules (Figma "Important terms & conditions"). */
const GAINKARO_TERMS = [
  'Add products to your cart only after tapping Shop & Earn in GainKaro',
  'Complete your purchase in the same visit, without switching apps',
  'Cashback is not paid on cancelled or returned orders',
];

function tilePhrase(tile: TimelineTile | undefined): string | null {
  if (!tile) return null;
  return `${tile.metric} ${tile.unit}`.trim();
}

function StoreSkeleton() {
  return (
    <View style={{ gap: spacing[24], paddingHorizontal: spacing[16] }}>
      <SkeletonBlock width={spacing[96]} height={spacing[48]} radius={radius.lg} />
      <SkeletonBlock width="90%" height={spacing[16]} />
      <SkeletonBlock width="70%" height={spacing[40]} />
      <SkeletonBlock width="100%" height={spacing[96]} radius={radius.lg} />
      <SkeletonBlock width="100%" height={spacing[96]} radius={radius.lg} />
    </View>
  );
}

export function StoreScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<StoreRoute>();
  const insets = useSafeAreaInsets();
  const { scrollY, onScroll } = useScrollY();
  const offline = useIsOffline();

  const slug = route.params?.slug ?? null;
  const { data: store, isPending, fetchStatus, error, refetch, isRefetching } = useOfferStore(slug);
  const { data: fitnessStores } = useFitnessStores();
  const { openClickOut, offerResume, clickOutSheets } = useClickOut();

  const name = store?.name || storeDisplayName(slug, '') || 'Store';
  const fitness: FitnessStore | undefined = fitnessStores?.find((s) => s.slug === slug);

  // ── State ────────────────────────────────────────────────────────────
  const loading = !!slug && !store && isPending && fetchStatus === 'fetching';
  const httpStatus = error instanceof ApiError ? error.status : 0;
  const unavailable = !store && !loading && (!slug || (httpStatus >= 400 && httpStatus < 500));
  const offlineState = !store && !loading && !unavailable;

  // ── Rates ────────────────────────────────────────────────────────────
  const tiered = store?.cashbackPrefix === 'Up to';
  const rate = store?.cashbackValue ?? '';
  const strike = store?.cashbackStrikeValue ?? '';
  const supplementLine =
    tiered && fitness?.supplementRate != null && fitness.supplementRateCategory
      ? `${fitness.supplementRateText} on ${fitness.supplementRateCategory}`
      : null;
  const headline = store ? `${tiered ? 'Up to' : 'Flat'} ${rate} cashback` : '';
  const heroSub = !store
    ? ''
    : tiered
      ? supplementLine
        ? `${supplementLine}, which covers protein and supplements`
        : 'Rates differ by category. See cashback rates.'
      : strike
        ? `Up from ${strike} on ${name}`
        : `On all ${name} orders`;
  const detailsSub = !store
    ? ''
    : tiered
      ? supplementLine
        ? `${supplementLine} (protein, supplements) · other categories differ`
        : 'Rates differ by category'
      : `on all ${name} orders${strike ? ` · up from ${strike}` : ''}`;
  const offerLine = !store
    ? ''
    : tiered
      ? supplementLine
        ? `${supplementLine.replace(' on ', ' cashback on ')}`
        : `Up to ${rate} cashback on ${name}`
      : `Flat ${rate} cashback on ${name}`;
  const rateLabel = store ? (tiered ? `up to ${rate}` : rate) : '';
  const hasLink = !!store?.cashbackUrl;

  const target: ClickOutTarget | null = store
    ? {
        kind: 'store',
        url: store.cashbackUrl,
        slug: store.slug || (slug ?? ''),
        name,
        logo: store.logo,
        offerLine,
        rateLabel,
      }
    : null;

  // After login from Shop & Earn: offer to continue (P0-06).
  useFocusEffect(
    useCallback(() => {
      if (target) void offerResume(target);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [target?.slug, offerResume]),
  );

  // ── Similar stores: same kind, highest rate first ───────────────────
  const similar = useMemo(() => {
    const kind = storeEntry(slug ?? '')?.kind;
    return (fitnessStores ?? [])
      .filter((s) => s.slug !== slug && (!kind || s.kind === kind))
      .sort((a, b) => b.rate - a.rate)
      .slice(0, 6);
  }, [fitnessStores, slug]);

  // ── Share (P1-14) ────────────────────────────────────────────────────
  const handleShare = useCallback(() => {
    const what = store ? `${name} pays ${tiered ? `up to ${rate}` : rate} cashback` : `Shop ${name}`;
    const link = `${PLAY_LINK}&utm_source=share_store&utm_campaign=${encodeURIComponent(slug ?? '')}`;
    Share.share({
      message: `${what} when you shop through GainKaro. Compare protein by ₹ per gram before you buy: ${link}`,
    })
      .then((res) => {
        if (res.action === Share.sharedAction) {
          analytics.track(Events.SHARE, {
            method: res.activityType ?? 'os_share_sheet',
            content_type: 'store',
            item_id: slug ?? undefined,
          });
        }
      })
      .catch(() => undefined);
  }, [name, rate, tiered, slug, store]);

  // ── Info sheets ──────────────────────────────────────────────────────
  const sheetRef = useRef<BottomSheetModal>(null);
  const [sheetTitle, setSheetTitle] = useState('');
  const [sheetTemplate, setSheetTemplate] = useState<BottomSheetTemplate>('icon-heading-body');
  const [sheetBodyProps, setSheetBodyProps] = useState<Omit<BottomSheetBodyProps, 'template'>>({});
  const presentSheet = useCallback(
    (title: string, template: BottomSheetTemplate, bodyProps: Omit<BottomSheetBodyProps, 'template'>) => {
      setSheetTitle(title);
      setSheetTemplate(template);
      setSheetBodyProps(bodyProps);
      requestAnimationFrame(() => sheetRef.current?.present());
    },
    [],
  );
  const dismissSheet = useCallback(() => sheetRef.current?.dismiss(), []);

  const tiles = store?.timelineTiles ?? [];
  const confirmTile = tiles.find((t) => t.kind === 'confirm');
  const confirmPhrase = tilePhrase(confirmTile);
  const appTile = tiles.find((t) => t.kind === 'appOrders');

  const openTile = useCallback(
    (i: number) => {
      const tile = tiles[i];
      if (!tile) return;
      if (tile.kind === 'track') {
        presentSheet('Cashback tracking timeline', 'icon-heading-body', {
          image: images.screenstate.tracking,
          heading: `Pending within ${tilePhrase(tile)}`,
          body: `Your ${name} order shows as pending within ${tilePhrase(tile)}.${
            confirmPhrase ? ` It shows as pending in Earnings until ${name} confirms it (about ${confirmPhrase}).` : ''
          }`,
        });
      } else if (tile.kind === 'confirm') {
        presentSheet('Cashback confirmation timeline', 'icon-heading-body', {
          image: images.screenstate.confirmation,
          heading: `Confirms in about ${tilePhrase(tile)}`,
          body: `After the return and exchange period ends, ${name} takes up to ${tilePhrase(tile)} to finalise its report. Once we receive it, we update your cashback status. Until then it shows as pending in Earnings.`,
        });
      } else {
        const eligible = tile.metric === 'Yes';
        presentSheet('Cashback on app orders?', 'icon-heading-body', {
          image: images.screenstate.appOrders,
          heading: eligible ? 'App orders earn cashback' : 'App orders don’t earn cashback',
          body: eligible
            ? `Shop on ${name}’s app or website by clicking through GainKaro to be eligible for cashback.`
            : `Shop on ${name}’s website (not the app) by clicking through GainKaro to be eligible for cashback. If the ${name} app opens, go back and finish your order in the browser.`,
        });
      }
    },
    [tiles, presentSheet, name, confirmPhrase],
  );

  const openRates = useCallback(
    () =>
      presentSheet('Cashback rates', 'rate-list', {
        rewardRates: store?.rewardRates ?? [],
      }),
    [presentSheet, store],
  );
  const openTerms = useCallback(
    () =>
      presentSheet('Terms and conditions', 'terms-list', {
        text: store?.termsIntro ?? 'Standard CashKaro cashback terms apply.',
        bullets: store?.termsBullets ?? [],
      }),
    [presentSheet, store],
  );
  const openHowToGet = useCallback(
    () =>
      presentSheet('How to get this offer', 'numbered-list', {
        text: `Shop at ${name} through GainKaro to earn your cashback:`,
        bullets:
          store?.howToSteps && store.howToSteps.length > 0
            ? store.howToSteps
            : [
                `Tap Shop & Earn in GainKaro to visit ${name}`,
                'Shop as usual — same prices & offers apply',
                'Your cashback tracks after the order ships',
              ],
      }),
    [presentSheet, store, name],
  );
  const openOfferDetails = useCallback(
    () =>
      presentSheet('Offer details', 'numbered-list', {
        text: `Earn ${offerLine.charAt(0).toLowerCase()}${offerLine.slice(1)}.`,
        bullets:
          store?.offerDetails && store.offerDetails.length > 0
            ? store.offerDetails
            : (store?.rewardRates ?? []).map((r) => `${r.rate} ${r.description}`),
      }),
    [presentSheet, store, offerLine],
  );

  // ── Error / unavailable states ───────────────────────────────────────
  if (unavailable || offlineState) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background.default }}>
        <StatusBar style="dark" />
        <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1 }}>
          <Header leading="back" title={name} onLeadingPress={() => navigation.goBack()} />
          {unavailable ? (
            <ScreenState
              variant="unavailable"
              title="This store isn’t available right now"
              body="It isn’t paying cashback through GainKaro at the moment. Compare other stores that sell your product."
              actionLabel="Browse stores"
              onAction={() => navigation.navigate('AllStores')}
            />
          ) : (
            <ScreenState
              title="You’re offline"
              body={
                offline
                  ? 'Connect to see this store’s live cashback rates.'
                  : 'Couldn’t load this store’s live cashback rates. Check your connection and try again.'
              }
              actionLabel="Try again"
              actionLoading={isRefetching}
              onAction={() => refetch()}
            />
          )}
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.sunken }}>
      <StatusBar style="dark" />

      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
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
        contentContainerStyle={{ paddingBottom: layout.stickyFooterInset + insets.bottom }}
      >
        {/* 1. Hero */}
        <View
          style={{
            backgroundColor: colors.background.emphasis,
            paddingTop: insets.top + spacing[48] + spacing[8],
            minHeight: insets.top + spacing[48] + spacing[8] + HERO_BODY_H,
            overflow: 'hidden',
          }}
        >
          <Image
            source={catalogImages.hero}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' }}
          />
          {/* Peach wash behind the text column so the rate stays readable
              over the photo at 360 dp and at large font sizes. */}
          <LinearGradient
            colors={[colors.background.emphasis, colors.background.emphasis, 'rgba(255,244,235,0)']}
            locations={[0, 0.45, 0.75]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            pointerEvents="none"
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <View style={{ width: '55%', paddingHorizontal: spacing[16], paddingBottom: spacing[24], gap: spacing[8] }}>
            {loading ? (
              <>
                <SkeletonBlock width="70%" height={spacing[32]} />
                <SkeletonBlock width="90%" height={spacing[16]} />
              </>
            ) : (
              <>
                {strike && !tiered ? (
                  <View
                    style={{
                      alignSelf: 'flex-start',
                      paddingHorizontal: spacing[8],
                      paddingVertical: spacing[2],
                      borderRadius: radius.xs,
                      backgroundColor: colors.feedback.success.subtle,
                    }}
                  >
                    <Text variant="caption10SemiBold" color={colors.feedback.success.text}>
                      Higher rate
                    </Text>
                  </View>
                ) : null}
                <Text variant="heading28Bold" color={colors.text.primary} accessibilityRole="header">
                  {headline}
                </Text>
                <Text variant="body14Regular" color={colors.text.secondary}>
                  {heroSub}
                </Text>
              </>
            )}
          </View>
        </View>

        {loading ? (
          <View style={{ paddingTop: spacing[24] }}>
            <StoreSkeleton />
          </View>
        ) : store ? (
          <View style={{ width: '100%', gap: spacing[24], paddingTop: spacing[24] }}>
            {/* 2. About */}
            <StoreAboutBrand
              brandDescription
              logo={store.logo ? { uri: store.logo } : undefined}
              description={store.description}
              onViewMore={() => undefined}
              style={{ width: '100%' }}
            />
            <Divider style="section" />

            {/* 3. Cashback details */}
            <StoreCashbackDetails
              bonusOffer={store.isUpsell}
              flatText={tiered ? 'Up to' : 'Flat'}
              strikeText={tiered ? '' : strike}
              percentText={rate}
              cashbackText="cashback"
              subtitle={detailsSub}
              bonusValue={store.upsellText}
              onViewRates={openRates}
              style={{ width: '100%' }}
            />
            <Divider style="section" />

            {/* 4. Offer */}
            <StoreOfferDetails
              copyCode={false}
              howToGetThisOffer
              title={`${name} offer`}
              offerText={offerLine}
              seeDetailsLabel="See offer details"
              onSeeDetails={openOfferDetails}
              onHowToGet={openHowToGet}
              style={{ width: '100%' }}
            />

            {/* 5. Important details — only tiles with real values (P1-03) */}
            {tiles.length > 0 ? (
              <>
                <Divider style="section" />
                <StoreCashbackTimelines
                  appOrderTile={!!appTile}
                  tiles={tiles}
                  onTilePress={openTile}
                  style={{ width: '100%' }}
                />
              </>
            ) : null}
            <Divider style="section" />

            {/* 6. Important terms */}
            <StoreTermsConditions
              property1="Card View"
              cards={GAINKARO_TERMS.map((text, i) => ({
                text,
                icon: store.termsCards[i % Math.max(store.termsCards.length, 1)]?.icon ?? 'feat-discount-outline',
              }))}
              onViewAll={openTerms}
              style={{ width: '100%' }}
            />

            {/* 7. FAQ (the store's own, from the API) */}
            {store.faq && store.faq.length > 0 ? (
              <>
                <Divider style="section" />
                <StoreFaq items={store.faq} style={{ width: '100%' }} />
              </>
            ) : null}

            {/* 8. Similar stores */}
            {similar.length > 0 ? (
              <>
                <Divider style="section" />
                <View style={{ gap: spacing[12] }}>
                  <Text
                    variant="heading18SemiBold"
                    color={colors.text.primary}
                    style={{ paddingHorizontal: spacing[16] }}
                    accessibilityRole="header"
                  >
                    Similar stores
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: spacing[16], gap: spacing[8] }}
                  >
                    {similar.map((s) => (
                      <Pressable
                        key={s.slug}
                        accessibilityRole="button"
                        accessibilityLabel={`${s.name}, ${s.upTo ? 'up to' : 'flat'} ${s.rateText} cashback`}
                        onPress={() => navigation.push('Store', { slug: s.slug })}
                        style={({ pressed }) => ({
                          width: SIMILAR_TILE_W,
                          padding: spacing[8],
                          gap: spacing[8],
                          alignItems: 'center',
                          borderRadius: radius.lg,
                          borderWidth: borderWidth.thin,
                          borderColor: colors.border.subtle3,
                          backgroundColor: pressed ? colors.action.tertiary.hover : colors.surface.default,
        transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
                        })}
                      >
                        <View
                          style={{
                            alignSelf: 'stretch',
                            marginTop: -spacing[8],
                            marginHorizontal: -spacing[8],
                            paddingVertical: spacing[4],
                            borderTopLeftRadius: radius.lg,
                            borderTopRightRadius: radius.lg,
                            backgroundColor: s.previousRateText ? colors.feedback.success.subtle : colors.surface.alert,
                          }}
                        >
                          <Text
                            variant="body12Medium"
                            align="center"
                            color={s.previousRateText ? colors.feedback.success.text : colors.feedback.error.text}
                          >
                            {s.previousRateText ? 'Higher rate' : 'Live now'}
                          </Text>
                        </View>
                        {s.logo ? (
                          <RemoteImage
                            source={{ uri: s.logo }}
                            style={{ width: '100%', height: SIMILAR_LOGO_H }}
                            resizeMode="contain"
                          />
                        ) : (
                          <Text variant="body12SemiBold" color={colors.text.primary} align="center">
                            {s.name}
                          </Text>
                        )}
                        <View
                          style={{
                            alignSelf: 'stretch',
                            paddingVertical: spacing[6],
                            borderRadius: radius.sm,
                            backgroundColor: colors.action.accent.default,
                          }}
                        >
                          <Text variant="caption10SemiBold" color={colors.action.accent.text} align="center">
                            {s.upTo ? 'Up to' : 'Flat'} {s.rateText} cashback
                          </Text>
                        </View>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
              </>
            ) : null}
          </View>
        ) : null}
      </Animated.ScrollView>

      <ScrollTopBar scrollY={scrollY} fadeAt={HERO_BODY_H} withHeader title={name} />
      {/* Overlay header: round back + share over the hero */}
      <View style={{ position: 'absolute', top: insets.top, left: 0, right: 0 }}>
        <MastheadHeader
          iconType="solid"
          leading="back"
          trailingGlyph="share"
          onLeadingPress={() => navigation.goBack()}
          onTrailingPress={handleShare}
        />
      </View>

      {/* Sticky Shop & Earn */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.surface.default }}>
        <FooterButtons
          buttons="single"
          size={52}
          shadow="on"
          color="main"
          strip={store && !hasLink ? 'caption' : 'none'}
          stripText="Shop & Earn isn’t available for this store right now"
          primaryLabel={store && hasLink ? `Shop & Earn ${rateLabel}` : 'Shop & Earn'}
          primaryIcon="trailing"
          primaryIconName="chevron-right"
          primaryDisabled={!store || !hasLink}
          onPrimary={() => {
            if (!target) return;
            analytics.track(Events.OFFER_SHOP, { store: name, cashback_kind: store?.cashbackKind });
            void openClickOut(target);
          }}
        />
      </View>

      {clickOutSheets}

      <BottomSheet
        ref={sheetRef}
        title={sheetTitle}
        showStroke
        template={sheetTemplate}
        bodyProps={sheetBodyProps}
        footer
        footerProps={{
          buttons: 'single',
          size: 52,
          color: 'main',
          primaryLabel: 'Got it',
          onPrimary: dismissSheet,
        }}
      />
    </View>
  );
}

