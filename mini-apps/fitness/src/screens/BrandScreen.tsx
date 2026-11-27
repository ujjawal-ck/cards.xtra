/**
 * BrandScreen — "Where to buy [brand]" plus "Check your tub".
 *
 * Stores: the brand's confirmed sellers (catalog) that CashKaro returns live,
 * highest rate first. A multi-brand store's headline rate may not apply to
 * every brand, so the store page (its terms) is one tap away.
 * Check: the brand's own published authenticity steps, with source.
 */
import React, { useMemo } from 'react';
import { View, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Button, Divider } from '../atoms';
import { StoreTile, DiscBulletList } from '../molecules';
import { Header, ScreenState } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, borderWidth } from '../tokens';
import { useFitnessStores } from '../query/useFitnessStores';
import { sortBySupplementRate } from '../api/fitnessStoresMapper';
import { storeEntry } from '../data/fitnessStores';
import { BRANDS } from '../data/catalog/brands';
import { PRODUCTS } from '../data/catalog/products';
import { openUrl } from '../lib/openUrl';
import { analytics, Events } from '../analytics';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Brand'>;
type Rt = RouteProp<RootStackParamList, 'Brand'>;

const TYPE_LABEL: Record<string, string> = {
  whey: 'Whey',
  isolate: 'Isolate',
  plant: 'Plant protein',
  creatine: 'Creatine',
};

export function BrandScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const brand = BRANDS.find((b) => b.id === params.brandId);
  const { data, isLoading, isError, refetch } = useFitnessStores();

  const stores = useMemo(() => {
    if (!brand) return [];
    return sortBySupplementRate((data ?? []).filter((s) => brand.soldAt.includes(s.slug)));
  }, [data, brand]);
  const products = useMemo(() => PRODUCTS.filter((p) => p.brandId === brand?.id), [brand]);

  if (!brand) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background.default }}>
        <Header leading="back" title="Brand" onLeadingPress={() => navigation.goBack()} />
        <ScreenState title="Brand not found" body="Go back and pick another brand." />
      </SafeAreaView>
    );
  }

  const multiBrand = stores.some((s) => storeEntry(s.slug)?.multiBrand);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.default }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1 }}>
        <Header leading="back" title={brand.name} onLeadingPress={() => navigation.goBack()} />
        <ScrollView contentContainerStyle={{ paddingVertical: spacing[16], gap: spacing[24] }}>
          {/* Where to buy */}
          <View style={{ paddingHorizontal: spacing[16], gap: spacing[12] }}>
            <Text variant="heading20SemiBold" color={colors.text.primary}>
              Where to buy {brand.name}
            </Text>
            {isLoading ? (
              <ActivityIndicator color={colors.action.primary.default} />
            ) : isError ? (
              <ScreenState
                title="Couldn’t load stores"
                body="Check your connection and try again."
                actionLabel="Try again"
                onAction={() => refetch()}
              />
            ) : stores.length === 0 ? (
              <Text variant="body14Regular" color={colors.text.secondary}>
                None of the stores that sell {brand.name} pay cashback through CashKaro right now.
              </Text>
            ) : (
              <>
                {stores.map((s) => (
                  <StoreTile
                    key={s.slug}
                    store={s}
                    onPress={() => {
                      analytics.track(Events.SELECT_CONTENT, {
                        content_type: 'brand_store',
                        item_id: `${brand.id}:${s.slug}`,
                      });
                      navigation.navigate('Store', { slug: s.slug });
                    }}
                  />
                ))}
                {multiBrand ? (
                  <Text variant="body12Regular" color={colors.text.tertiary}>
                    Stores that sell many brands may pay a different rate on {brand.name}. Check the
                    store’s cashback rates and terms before you shop.
                  </Text>
                ) : null}
              </>
            )}
          </View>

          <Divider style="section" />

          {/* Check your tub */}
          <View style={{ paddingHorizontal: spacing[16], gap: spacing[12] }}>
            <Text variant="heading20SemiBold" color={colors.text.primary}>
              Check your tub
            </Text>
            {brand.verifySteps.length > 0 ? (
              <>
                <Text variant="body14Regular" color={colors.text.secondary}>
                  {brand.name} says to check your pack like this:
                </Text>
                <DiscBulletList items={brand.verifySteps} />
                {brand.verifyUrl ? (
                  <Button
                    label={`Open ${brand.name}’s check`}
                    variant="outline"
                    tone="main"
                    size={44}
                    onPress={() => openUrl(brand.verifyUrl)}
                  />
                ) : null}
              </>
            ) : (
              <Text variant="body14Regular" color={colors.text.secondary}>
                {brand.name} doesn’t publish an authenticity check that we could find. Buy from the
                brand’s own store or an authorised seller.
              </Text>
            )}
            <Text variant="body12Regular" color={colors.text.tertiary}>
              We don’t test products. Steps taken from the brand’s own page, checked on {brand.checkedOn}.
            </Text>
          </View>

          {/* Products */}
          {products.length > 0 ? (
            <>
              <Divider style="section" />
              <View style={{ paddingHorizontal: spacing[16], gap: spacing[12] }}>
                <Text variant="heading20SemiBold" color={colors.text.primary}>
                  Work out ₹ per gram
                </Text>
                {products.map((p) => (
                  <Pressable
                    key={p.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${p.name}, work out price per gram`}
                    onPress={() => navigation.navigate('ProteinCalculator', { productId: p.id })}
                    style={({ pressed }) => ({
                      padding: spacing[12],
                      borderRadius: radius.lg,
                      borderWidth: borderWidth.thin,
                      borderColor: colors.border.subtle3,
                      backgroundColor: pressed ? colors.surface.sunken : colors.surface.default,
                      gap: spacing[2],
                    })}
                  >
                    <Text variant="body14SemiBold" color={colors.text.primary}>
                      {p.name}
                    </Text>
                    <Text variant="body12Regular" color={colors.text.secondary}>
                      {TYPE_LABEL[p.type] ?? p.type} · {p.packGrams >= 1000 ? `${p.packGrams / 1000} kg` : `${p.packGrams} g`}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
