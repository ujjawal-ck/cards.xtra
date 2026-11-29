/**
 * CompareScreen — up to 3 products side by side (Figma calculator/compare
 * 79:727, spec §3.5, P1-13). Sorted by ₹ per gram at the prices the user
 * typed. Each card: brand, Remove, name, "{pack} · your price ₹x", a
 * "Lowest ₹ per gram" badge on the winner, ₹ per gram / ₹ per scoop / est.
 * cashback at the best supplement rate, and Shop & Earn to that store.
 * A product without a typed price shows "Add a price" instead of numbers.
 */
import React, { useMemo } from 'react';
import { View, ScrollView, Pressable, Share, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Button } from '../atoms';
import { Header, ScreenState } from '../organisms';
import { InlineMessage } from '../molecules';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { colors, spacing, radius, elevation, mediaSize } from '../tokens';
import { useFitnessStores } from '../query/useFitnessStores';
import { packLabel } from '../lib/catalogRates';
import { productImage } from '../assets/images/catalog';
import { priceBreakdown, formatPerGram } from '../lib/pricePerGram';
import { buildSellerRows } from '../lib/whereToBuy';
import { useTypedPrices } from '../lib/typedPrices';
import { useCompare, removeFromCompare, restoreCompare, COMPARE_MAX } from '../lib/compareStore';
import { toast } from '../lib/toast';
import { useClickOut } from '../lib/useClickOut';
import { formatINR } from '../lib/money';
import { useCatalog } from '../catalog';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function Badge({ text }: { text: string }) {
  return (
    <View style={{ paddingHorizontal: spacing[8], paddingVertical: spacing[2], borderRadius: radius.full, backgroundColor: colors.feedback.success.subtle }}>
      <Text variant="body12SemiBold" color={colors.feedback.success.text}>
        {text}
      </Text>
    </View>
  );
}

function Tile({ label, value, sub, accent }: { label: string; value: string; sub: string; accent?: boolean }) {
  return (
    <View style={{ flex: 1, minWidth: '30%', padding: spacing[8], gap: spacing[2], borderRadius: radius.sm, backgroundColor: colors.background.muted }}>
      <Text variant="body12Regular" color={colors.text.secondary}>
        {label}
      </Text>
      <Text variant="body16Bold" color={accent ? colors.cashback.text : colors.text.primary}>
        {value}
      </Text>
      <Text variant="body12Regular" color={colors.text.secondary}>
        {sub}
      </Text>
    </View>
  );
}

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
  const { brands: BRANDS, products: PRODUCTS } = useCatalog();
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
  // ₹ per gram of protein and ₹ per gram of creatine aren't comparable:
  // badge a winner only when every priced product is the same kind.
  const pricedItems = items.filter((i) => i.res);
  const sameKind = new Set(pricedItems.map((i) => (i.p.type === 'creatine' ? 'creatine' : 'protein'))).size <= 1;
  const priced = sameKind ? pricedItems.length : 0;
  const winnerGram = items.find((i) => i.res)?.p.id;
  const winnerScoop = [...items].filter((i) => i.res).sort((a, b) => a.res!.perServing - b.res!.perServing)[0]?.p.id;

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
          <ScrollView contentContainerStyle={{ padding: spacing[16], gap: spacing[12], paddingBottom: spacing[24] }}>
            <Text variant="body12Regular" color={colors.text.secondary}>
              {items.length} of {COMPARE_MAX} products · sorted by ₹ per gram. Prices are the ones you typed.
            </Text>
            {items.map(({ p, brand, price, res, best }) => (
              <View
                key={p.id}
                style={{ padding: spacing[16], gap: spacing[12], borderRadius: radius.xl, backgroundColor: colors.surface.default, ...elevation.light.sm }}
              >
                <View style={{ flexDirection: 'row', gap: spacing[12] }}>
                  <View
                    style={{
                      width: mediaSize[56],
                      height: mediaSize[56],
                      borderRadius: radius.lg,
                      overflow: 'hidden',
                      backgroundColor: colors.background.emphasis,
                    }}
                  >
                    <Image source={productImage(p)} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                  </View>
                  <View style={{ flex: 1, gap: spacing[2] }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text variant="body12Regular" color={colors.text.secondary}>
                        {brand.name}
                      </Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${p.name}`}
                        onPress={() => {
                          const previous = [...ids];
                          removeFromCompare(p.id);
                          toast.show({ text: `Removed ${p.name}`, actionLabel: 'Undo', onAction: () => restoreCompare(previous) });
                        }}
                        hitSlop={spacing[12]}
                      >
                        <Text variant="body12SemiBold" color={colors.action.tertiary.text}>
                          Remove
                        </Text>
                      </Pressable>
                    </View>
                    <Text variant="body16SemiBold" color={colors.text.primary}>
                      {p.name}
                    </Text>
                    <Text variant="body12Regular" color={colors.text.secondary}>
                      {packLabel(p.packGrams)}
                      {price ? ` · your price ${formatINR(price)}` : ''}
                    </Text>
                  </View>
                </View>

                {(winnerGram === p.id || winnerScoop === p.id) && priced > 1 ? (
                  <View style={{ flexDirection: 'row', gap: spacing[8], flexWrap: 'wrap' }}>
                    {winnerGram === p.id ? <Badge text="Lowest ₹ per gram" /> : null}
                    {winnerScoop === p.id && winnerScoop !== winnerGram ? <Badge text="Lowest ₹ per scoop" /> : null}
                  </View>
                ) : null}

                {res ? (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[8] }}>
                    <Tile label="₹ per gram" value={formatPerGram(res.perGram)} sub={`of ${p.type === 'creatine' ? 'creatine' : 'protein'}`} />
                    <Tile label="₹ per scoop" value={formatINR(Math.round(res.perServing * 100) / 100)} sub="per label" />
                    {best?.estimate ? (
                      <Tile
                        label="Est. cashback"
                        value={`about ${formatINR(best.estimate)}`}
                        sub={`${best.rateLabel?.split(' ')[0]} at ${best.name}`}
                        accent
                      />
                    ) : null}
                  </View>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => navigation.navigate('ProteinCalculator', { productId: p.id })}
                    hitSlop={spacing[12]}
                  >
                    <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
                      Add a price to compare
                    </Text>
                  </Pressable>
                )}

                {best?.cashbackUrl ? (
                  <Button
                    label="Shop & Earn"
                    variant="solid"
                    tone="accent"
                    size={36}
                    accessibilityLabel={`Shop & Earn on ${best.name}`}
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
            ))}
            <InlineMessage
              tone="info"
              message="Est. cashback = your price × the highest rate a store pays on supplements for that product, rounded down to ₹1. Shop & Earn opens that store. Figures are per label claim."
            />
          </ScrollView>
        )}
      </SafeAreaView>
      {clickOutSheets}
    </View>
  );
}
