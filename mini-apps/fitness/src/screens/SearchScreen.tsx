/**
 * SearchScreen — search products, brands and stores (Figma 48:17137 /
 * 48:17554, spec §3.2). There is no search API: it searches the catalogue
 * and the live store list on the phone (lib/catalogSearch).
 *
 * Empty field: "Recent searches" (this phone, with Clear) and "Try
 * searching" (fixed category queries with live counts, C4). Typing: Products,
 * Brands and Stores sections.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, ScrollView, Pressable, TextInput, Image } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as SecureStore from 'expo-secure-store';

import { Text, Icon, Chip } from '../atoms';
import { ProductCard } from '../molecules';
import { ScreenState } from '../organisms';
import { BackArrowGlyph } from '../organisms/Header';
import { brandLogo } from '../assets/images/catalog';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, iconSize, borderWidth, typography, mediaSize, opacity } from '../tokens';
import { PRODUCTS } from '../data/catalog/products';
import { BRANDS } from '../data/catalog/brands';
import { FITNESS_STORES } from '../data/fitnessStores';
import { useFitnessStores } from '../query/useFitnessStores';
import { topRateForBrand } from '../lib/catalogRates';
import { searchCatalog, SEARCH_SUGGESTIONS } from '../lib/catalogSearch';
import { play } from '../lib/haptics';
import { analytics, Events } from '../analytics';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Search'>;

const RECENT_KEY = 'gk_recent_searches';
const RECENT_MAX = 6;
const SEARCH_H = 48;

const brandById = new Map(BRANDS.map((b) => [b.id, b]));
const storeRefs = FITNESS_STORES.map((s) => ({ slug: s.slug, name: s.name }));

function SectionTitle({ children }: { children: string }) {
  return (
    <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header" style={{ marginBottom: spacing[8] }}>
      {children}
    </Text>
  );
}

function ResultRow({
  logo,
  initial,
  title,
  sub,
  subAccent,
  first,
  onPress,
}: {
  logo?: ImageSourcePropType;
  initial: string;
  title: string;
  sub?: string;
  subAccent?: boolean;
  first: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={sub ? `${title}, ${sub}` : title}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing[12],
        paddingVertical: spacing[12],
        borderTopWidth: first ? 0 : borderWidth.thin,
        borderTopColor: colors.border.subtle3,
        opacity: pressed ? opacity[80] : 1,
      })}
    >
      <View
        style={{
          width: mediaSize[40],
          height: mediaSize[40],
          borderRadius: radius.sm,
          borderWidth: borderWidth.thin,
          borderColor: colors.border.default,
          alignItems: 'center',
          justifyContent: 'center',
          padding: spacing[4],
          backgroundColor: colors.surface.default,
        }}
      >
        {logo ? (
          <Image source={logo} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
        ) : (
          <Text variant="body14SemiBold" color={colors.text.secondary}>
            {initial}
          </Text>
        )}
      </View>
      <View style={{ flex: 1, gap: spacing[2] }}>
        <Text variant="body14SemiBold" color={colors.text.primary}>
          {title}
        </Text>
        {sub ? (
          <Text variant={subAccent ? 'body12SemiBold' : 'body12Regular'} color={subAccent ? colors.cashback.text : colors.text.secondary}>
            {sub}
          </Text>
        ) : null}
      </View>
      <Icon name="chevron-right" size={iconSize[20]} color={colors.icon.features} />
    </Pressable>
  );
}

export function SearchScreen() {
  const navigation = useNavigation<Nav>();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<TextInput>(null);
  const { data: stores, isPending, fetchStatus } = useFitnessStores();
  const ratesLoading = !stores && isPending && fetchStatus === 'fetching';

  useEffect(() => {
    play('searchOpen');
    SecureStore.getItemAsync(RECENT_KEY)
      .then((raw) => setRecent(raw ? (JSON.parse(raw) as string[]).filter((x) => typeof x === 'string') : []))
      .catch(() => undefined);
  }, []);

  const remember = (q: string) => {
    const t = q.trim();
    if (!t) return;
    const next = [t, ...recent.filter((r) => r.toLowerCase() !== t.toLowerCase())].slice(0, RECENT_MAX);
    setRecent(next);
    SecureStore.setItemAsync(RECENT_KEY, JSON.stringify(next)).catch(() => undefined);
  };
  const clearRecent = () => {
    setRecent([]);
    SecureStore.deleteItemAsync(RECENT_KEY).catch(() => undefined);
  };

  const results = useMemo(() => searchCatalog(query, PRODUCTS, BRANDS, storeRefs), [query]);
  const total = results.products.length + results.brands.length + results.stores.length;
  const productCount = (q: string) => searchCatalog(q, PRODUCTS, BRANDS, []).products.length;

  const openProduct = (id: string) => {
    remember(query);
    analytics.track(Events.SEARCH_RESULT_SELECT, { content_type: 'product', item_id: id });
    navigation.navigate('Product', { productId: id });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1 }}>
        {/* Search field */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[8], padding: spacing[16], paddingBottom: spacing[8] }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => navigation.goBack()} hitSlop={spacing[12]}>
            <BackArrowGlyph size={iconSize[24]} color={colors.icon.actions} />
          </Pressable>
          <View
            style={{
              flex: 1,
              height: SEARCH_H,
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing[8],
              paddingHorizontal: spacing[12],
              borderRadius: radius.lg,
              borderWidth: borderWidth.thin,
              borderColor: colors.border.default,
              backgroundColor: colors.surface.default,
            }}
          >
            <Icon name="search-outline" size={iconSize[20]} color={colors.icon.features} />
            <TextInput
              ref={inputRef}
              autoFocus
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => {
                remember(query);
                analytics.track(Events.SEARCH, { query_length: query.trim().length });
              }}
              placeholder="Search products, brands, stores"
              placeholderTextColor={colors.text.secondary}
              returnKeyType="search"
              accessibilityLabel="Search products, brands, stores"
              style={[typography.body14Regular, { flex: 1, color: colors.text.primary, paddingVertical: 0 }]}
            />
            {query ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')} hitSlop={spacing[12]}>
                <Icon name="close" size={iconSize[20]} color={colors.icon.features} />
              </Pressable>
            ) : null}
          </View>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: spacing[16], gap: spacing[24] }}>
          {!query.trim() ? (
            <>
              {recent.length > 0 ? (
                <View style={{ gap: spacing[12] }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <SectionTitle>Recent searches</SectionTitle>
                    <Pressable accessibilityRole="button" onPress={clearRecent} hitSlop={spacing[12]}>
                      <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
                        Clear
                      </Text>
                    </Pressable>
                  </View>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[8] }}>
                    {recent.map((r) => (
                      <Chip key={r} label={r} size={32} onPress={() => setQuery(r)} />
                    ))}
                  </View>
                </View>
              ) : null}
              <View style={{ gap: spacing[4] }}>
                <SectionTitle>Try searching</SectionTitle>
                <View style={{ borderRadius: radius.xl, backgroundColor: colors.surface.default, paddingHorizontal: spacing[16] }}>
                  {SEARCH_SUGGESTIONS.map((s, i) => (
                    <Pressable
                      key={s}
                      accessibilityRole="button"
                      onPress={() => setQuery(s)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: spacing[12],
                        paddingVertical: spacing[16],
                        borderTopWidth: i > 0 ? borderWidth.thin : 0,
                        borderTopColor: colors.border.subtle3,
                      }}
                    >
                      <Icon name="search-outline" size={iconSize[20]} color={colors.icon.features} />
                      <Text variant="body14Medium" color={colors.text.primary} style={{ flex: 1 }}>
                        {s}
                      </Text>
                      <Text variant="body12Regular" color={colors.text.secondary}>
                        {productCount(s)} products
                      </Text>
                      <Icon name="chevron-right" size={iconSize[20]} color={colors.icon.features} />
                    </Pressable>
                  ))}
                </View>
              </View>
            </>
          ) : total === 0 ? (
            <ScreenState
              title="No matching results"
              body="Try a brand like MuscleBlaze, or a type like whey or creatine."
              actionLabel="Clear search"
              onAction={() => setQuery('')}
            />
          ) : (
            <>
              {results.products.length > 0 ? (
                <View>
                  <SectionTitle>{`Products · ${results.products.length}`}</SectionTitle>
                  {results.products.map((p) => (
                    <View
                      key={p.id}
                      style={{
                        marginBottom: spacing[12],
                        paddingHorizontal: spacing[12],
                        borderRadius: radius.lg,
                        borderWidth: borderWidth.thin,
                        borderColor: colors.border.default,
                        backgroundColor: colors.surface.default,
                      }}
                    >
                    <ProductCard
                      key={p.id}
                      layout="row"
                      product={p}
                      brandName={brandById.get(p.brandId)?.name ?? ''}
                      topRate={topRateForBrand(brandById.get(p.brandId), stores)}
                      rateLoading={ratesLoading}
                      onPress={() => openProduct(p.id)}
                    />
                    </View>
                  ))}
                </View>
              ) : null}
              {results.brands.length > 0 ? (
                <View>
                  <SectionTitle>{`Brands · ${results.brands.length}`}</SectionTitle>
                  <View style={{ borderRadius: radius.xl, backgroundColor: colors.surface.default, paddingHorizontal: spacing[16] }}>
                    {results.brands.map((b, i) => {
                      const n = PRODUCTS.filter((p) => p.brandId === b.id).length;
                      return (
                        <ResultRow
                          key={b.id}
                          first={i === 0}
                          logo={brandLogo[b.id]}
                          initial={b.name.charAt(0)}
                          title={b.name}
                          sub={`${n} ${n === 1 ? 'product' : 'products'}${b.verifySteps.length > 0 ? ' · authenticity check' : ''}`}
                          onPress={() => {
                            remember(query);
                            navigation.navigate('Brand', { brandId: b.id });
                          }}
                        />
                      );
                    })}
                  </View>
                </View>
              ) : null}
              {results.stores.length > 0 ? (
                <View>
                  <SectionTitle>{`Stores · ${results.stores.length}`}</SectionTitle>
                  <View style={{ borderRadius: radius.xl, backgroundColor: colors.surface.default, paddingHorizontal: spacing[16] }}>
                    {results.stores.map((s, i) => {
                      const live = stores?.find((x) => x.slug === s.slug);
                      return (
                        <ResultRow
                          key={s.slug}
                          first={i === 0}
                          logo={live?.logo ? { uri: live.logo } : undefined}
                          initial={s.name.charAt(0)}
                          title={s.name}
                          sub={live ? `${live.upTo ? 'Up to' : 'Flat'} ${live.rateText} cashback` : undefined}
                          subAccent
                          onPress={() => {
                            remember(query);
                            navigation.navigate('Store', { slug: s.slug });
                          }}
                        />
                      );
                    })}
                  </View>
                </View>
              ) : null}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
