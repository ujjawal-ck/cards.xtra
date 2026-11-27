/**
 * CompareScreen — up to 3 products side by side (Figma calculator/compare
 * 79:727, spec §3.5, P1-13). Sorted by ₹ per gram at the prices the user
 * typed. Each card: brand, Remove, name, "{pack} · your price ₹x", a
 * "Lowest ₹ per gram" badge on the winner, ₹ per gram / ₹ per scoop / est.
 * cashback at the best supplement rate, and Shop & Earn to that store.
 * A product without a typed price shows "Add a price" instead of numbers.
 */
import React, { useMemo } from 'react';
import { View, ScrollView, Pressable, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Button } from '../atoms';
import { Header, ScreenState } from '../organisms';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, elevation, layout } from '../tokens';
import { PRODUCTS } from '../data/catalog/products';
import { BRANDS } from '../data/catalog/brands';
import { useFitnessStores } from '../query/useFitnessStores';
import { packLabel } from '../lib/catalogRates';
import { priceBreakdown, formatPerGram } from '../lib/pricePerGram';
import { buildSellerRows } from '../lib/whereToBuy';
import { useTypedPrices } from '../lib/typedPrices';
import { useCompare, removeFromCompare, COMPARE_MAX } from '../lib/compareStore';
import { useClickOut } from '../lib/useClickOut';
import { formatINR } from '../lib/money';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, gap: spacing[2] }}>
      <Text variant="body16Bold" color={colors.text.primary}>
        {value}
      </Text>
      <Text variant="body12Regular" color={colors.text.secondary}>
        {label}
      </Text>
    </View>
  );
}

export function CompareScreen() {
  const navigation = useNavigation<Nav>();
  const ids = useCompare();
  const prices = useTypedPrices();
  const { data: stores } = useFitnessStores();
  const { openClickOut, clickOutSheets } = useClickOut();

  const items = useMemo(() => {
    return ids
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is (typeof PRODUCTS)[number] => !!p)
      .map((p) => {
        const brand = BRANDS.find((b) => b.id === p.brandId)!;
        const price = prices.get(p.id) ?? null;
        const res = price ? priceBreakdown(price, p) : null;
        const best = buildSellerRows(brand, stores, price).find((r) => r.status === 'cashback');
        return { p, brand, price, res, best };
      })
      .sort((a, b) => (a.res?.perGram ?? Infinity) - (b.res?.perGram ?? Infinity));
  }, [ids, prices, stores]);
  const winner = items.find((i) => i.res)?.p.id;

  const share = () => {
    const lines = items
      .filter((i) => i.res)
      .map((i) => `${i.brand.name} ${i.p.name}: ${formatPerGram(i.res!.perGram)}/g`);
    Share.share({
      message: `My protein compare on GainKaro (per label, at the prices I saw):\n${lines.join('\n')}\nhttps://play.google.com/store/apps/details?id=com.cashkaro.fitness&utm_source=share_compare`,
    }).catch(() => undefined);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1 }}>
        <Header
          leading="back"
          title="Compare"
          trailingIcon={items.length > 0 ? 'social-app-outline' : undefined}
          trailingAccessibilityLabel="Share compare"
          onTrailingPress={share}
          onLeadingPress={() => navigation.goBack()}
        />
        {items.length === 0 ? (
          <ScreenState
            title="Nothing to compare yet"
            body="Open a product in Protein ₹ per gram, type the price you see and tap Add to compare."
            actionLabel="Open calculator"
            onAction={() => navigation.navigate('ProteinCalculator')}
          />
        ) : (
          <ScrollView contentContainerStyle={{ padding: spacing[16], gap: spacing[12], paddingBottom: layout.bottomNavInset }}>
            <Text variant="body12Regular" color={colors.text.secondary}>
              {items.length} of {COMPARE_MAX} products · sorted by ₹ per gram. Prices are the ones you typed.
            </Text>
            {items.map(({ p, brand, price, res, best }) => (
              <View
                key={p.id}
                style={{ padding: spacing[16], gap: spacing[12], borderRadius: radius.xl, backgroundColor: colors.surface.default, ...elevation.light.sm }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text variant="body12Regular" color={colors.text.secondary}>
                    {brand.name}
                  </Text>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${p.name}`} onPress={() => removeFromCompare(p.id)} hitSlop={spacing[12]}>
                    <Text variant="body12SemiBold" color={colors.action.tertiary.text}>
                      Remove
                    </Text>
                  </Pressable>
                </View>
                <View style={{ gap: spacing[2] }}>
                  <Text variant="body16SemiBold" color={colors.text.primary}>
                    {p.name}
                  </Text>
                  <Text variant="body12Regular" color={colors.text.secondary}>
                    {packLabel(p.packGrams)}
                    {price ? ` · your price ${formatINR(price)}` : ''}
                  </Text>
                </View>
                {winner === p.id && items.filter((i) => i.res).length > 1 ? (
                  <View
                    style={{
                      alignSelf: 'flex-start',
                      paddingHorizontal: spacing[8],
                      paddingVertical: spacing[2],
                      borderRadius: radius.full,
                      backgroundColor: colors.feedback.success.subtle,
                    }}
                  >
                    <Text variant="body12SemiBold" color={colors.feedback.success.text}>
                      Lowest ₹ per gram
                    </Text>
                  </View>
                ) : null}
                {res ? (
                  <View style={{ flexDirection: 'row', gap: spacing[12] }}>
                    <Metric value={formatPerGram(res.perGram)} label="per gram" />
                    <Metric value={formatINR(Math.round(res.perServing * 100) / 100)} label="per scoop" />
                    <Metric value={best?.estimate ? `about ${formatINR(best.estimate)}` : '—'} label="est. cashback" />
                  </View>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => navigation.navigate('ProteinCalculator', { productId: p.id })}
                  >
                    <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
                      Add a price to compare
                    </Text>
                  </Pressable>
                )}
                {best ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[12] }}>
                    <Text variant="body12SemiBold" color={colors.cashback.text} style={{ flex: 1 }}>
                      {best.rateLabel} at {best.name}
                    </Text>
                    {best.cashbackUrl ? (
                      <Button
                        label="Shop & Earn"
                        variant="solid"
                        tone="accent"
                        size={36}
                        onPress={() =>
                          void openClickOut({
                            kind: 'store',
                            url: best.cashbackUrl,
                            slug: best.slug,
                            name: best.name,
                            logo: best.logo,
                            offerLine: best.offerLine,
                            rateLabel: best.rateLabel?.split(' ')[0],
                          })
                        }
                      />
                    ) : null}
                  </View>
                ) : null}
              </View>
            ))}
            <Text variant="body12Regular" color={colors.text.secondary}>
              Est. cashback = your price × the highest rate a store pays on supplements for that product, rounded down to
              ₹1. Shop & Earn opens that store.
            </Text>
          </ScrollView>
        )}
      </SafeAreaView>
      {clickOutSheets}
    </View>
  );
}
