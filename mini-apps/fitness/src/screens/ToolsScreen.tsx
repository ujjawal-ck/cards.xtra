/**
 * ToolsScreen — the Tools tab (Figma tools/default 45:11984, spec §3.5).
 * Peach hero ("Tools" / "Buy smarter before you tap Shop & Earn." + product
 * art) · tool cards (Protein ₹ per gram, Check your tub) · "All fitness
 * stores" row · "Products you compared" rail (session compare list, with
 * the price the user typed; hidden when empty) · floating nav.
 */
import React from 'react';
import { View, ScrollView, Pressable, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Icon } from '../atoms';
import { ProductCard, PRODUCT_CARD_RAIL_W } from '../molecules';
import { FocusAwareStatusBar as StatusBar } from '../navigation/FocusAwareStatusBar';
import { useFloatingNavClearance } from '../navigation/floatingNav';
import { colors, spacing, radius, iconSize, mediaSize, elevation, opacity, motion } from '../tokens';
import { catalogImages } from '../assets/images/catalog';
import { useFitnessStores } from '../query/useFitnessStores';
import { topRateForBrand } from '../lib/catalogRates';
import { priceBreakdown, formatPerGram } from '../lib/pricePerGram';
import { useTypedPrices } from '../lib/typedPrices';
import { useCompare, clearCompare, restoreCompare } from '../lib/compareStore';
import { toast } from '../lib/toast';
import { useCatalog } from '../catalog';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const HERO_H = 180;

function ToolCard({
  image,
  title,
  body,
  link,
  background,
  onPress,
}: {
  image: number;
  title: string;
  body: string;
  link: string;
  background: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${body}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        gap: spacing[16],
        padding: spacing[16],
        borderRadius: radius.xl,
        backgroundColor: background,
        opacity: pressed ? opacity[80] : 1,
        transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
      })}
    >
      <Image
        source={image}
        style={{ width: mediaSize[64] + spacing[24], height: mediaSize[64] + spacing[24], borderRadius: radius.lg }}
        resizeMode="cover"
      />
      <View style={{ flex: 1, gap: spacing[6] }}>
        <Text variant="body16SemiBold" color={colors.text.primary}>
          {title}
        </Text>
        <Text variant="body14Regular" color={colors.text.secondary}>
          {body}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing[4] }}>
          <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
            {link}
          </Text>
          <Icon name="chevron-right" size={iconSize[20]} color={colors.action.tertiary.text} />
        </View>
      </View>
    </Pressable>
  );
}

export function ToolsScreen() {
  const { brands: BRANDS, products: PRODUCTS } = useCatalog();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const bottomClearance = useFloatingNavClearance();
  const scrollRef = React.useRef<ScrollView>(null);
  useScrollToTop(scrollRef);
  const compareIds = useCompare();
  const prices = useTypedPrices();
  const { data: stores, isPending: ratesPending, fetchStatus } = useFitnessStores();
  const ratesLoading = !stores && ratesPending && fetchStatus === 'fetching';
  const compared = compareIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is (typeof PRODUCTS)[number] => !!p);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.muted }}>
      <StatusBar style="dark" />
      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottomClearance }}>
        {/* Hero */}
        <View style={{ backgroundColor: colors.background.emphasis, paddingTop: insets.top, minHeight: insets.top + HERO_H, overflow: 'hidden' }}>
          <Image
            source={catalogImages.isolate}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
            style={{ position: 'absolute', top: insets.top, right: 0, bottom: 0, width: '60%' }}
          />
          <LinearGradient
            colors={[colors.background.emphasis, 'rgba(255,244,235,0)']}
            start={{ x: 0.4, y: 0 }}
            end={{ x: 0.7, y: 0 }}
            pointerEvents="none"
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <View style={{ padding: spacing[16], paddingTop: spacing[24], gap: spacing[6], width: '62%' }}>
            <Text variant="heading24Bold" color={colors.text.primary} accessibilityRole="header">
              Tools
            </Text>
            <Text variant="body14Regular" color={colors.text.secondary}>
              Buy smarter before you tap Shop & Earn.
            </Text>
          </View>
        </View>

        <View style={{ padding: spacing[16], gap: spacing[12] }}>
          <ToolCard
            image={catalogImages.toolCalculator}
            title="Protein ₹ per gram"
            body="Type the price you see. We work out the cost per gram of protein from the label."
            link="Open calculator"
            background={colors.surface.emphasis}
            onPress={() => navigation.navigate('ProteinCalculator')}
          />
          <ToolCard
            image={catalogImages.toolCheckTub}
            title="Check your tub"
            body="How each brand tells you to check a pack is authentic."
            link="Pick your brand"
            background={colors.promotional.skyBg}
            onPress={() => navigation.navigate('CheckTub')}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('AllStores')}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing[16],
              padding: spacing[16],
              borderRadius: radius.xl,
              backgroundColor: pressed ? colors.action.tertiary.hover : colors.surface.default,
        transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
              ...elevation.light.sm,
            })}
          >
            <View
              style={{
                width: spacing[48],
                height: spacing[48],
                borderRadius: radius.full,
                backgroundColor: colors.background.emphasis,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="cart-outline" size={iconSize[24]} color={colors.action.tertiary.text} />
            </View>
            <View style={{ flex: 1, gap: spacing[2] }}>
              <Text variant="body16SemiBold" color={colors.text.primary}>
                All fitness stores
              </Text>
              <Text variant="body14Regular" color={colors.text.secondary}>
                Every store with live cashback, highest rate first.
              </Text>
            </View>
            <Icon name="chevron-right" size={iconSize[24]} color={colors.icon.features} />
          </Pressable>
        </View>

        {compared.length > 0 ? (
          <View style={{ gap: spacing[12], paddingTop: spacing[8] }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing[16] }}>
              <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
                Products you compared
              </Text>
              <View style={{ flexDirection: 'row', gap: spacing[16] }}>
                {compared.length >= 2 ? (
                  <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Compare')} hitSlop={spacing[12]}>
                    <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
                      Compare
                    </Text>
                  </Pressable>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    const previous = [...compareIds];
                    clearCompare();
                    toast.show({ text: 'Compare cleared', actionLabel: 'Undo', onAction: () => restoreCompare(previous) });
                  }}
                  hitSlop={spacing[12]}
                >
                  <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
                    Clear
                  </Text>
                </Pressable>
              </View>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={PRODUCT_CARD_RAIL_W + spacing[12]}
              decelerationRate="fast"
              contentContainerStyle={{ paddingHorizontal: spacing[16], gap: spacing[12] }}
            >
              {compared.map((p) => {
                const b = BRANDS.find((x) => x.id === p.brandId);
                const typed = prices.get(p.id);
                const pg = typed ? priceBreakdown(typed, p)?.perGram : undefined;
                return (
                  <ProductCard
                    key={p.id}
                    layout="rail"
                    product={p}
                    brandName={b?.name ?? ''}
                    topRate={topRateForBrand(b, stores)}
                    rateLoading={ratesLoading}
                    perGramText={pg ? formatPerGram(pg) : undefined}
                    onPress={() => navigation.navigate('Product', { productId: p.id })}
                  />
                );
              })}
            </ScrollView>
            <Text variant="body12Regular" color={colors.text.secondary} style={{ paddingHorizontal: spacing[16] }}>
              ₹ per gram from the price you typed.
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
