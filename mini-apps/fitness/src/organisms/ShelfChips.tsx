/**
 * ShelfChips — Home's "Shop by shelf": one chip per shelf the product feed
 * actually holds (a scraped search term with products), with its product
 * count. Hidden when the feed has none, so Home never shows an empty shelf or
 * a made-up category. New shelves appear here with no app change.
 */
import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text } from '../atoms';
import { colors, spacing, radius, borderWidth, layout, motion } from '../tokens';
import type { Shelf } from '../api/products';

export interface ShelfChipsProps {
  shelves: Shelf[];
  onPressShelf: (shelf: Shelf) => void;
}

const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

export function ShelfChips({ shelves, onPressShelf }: ShelfChipsProps) {
  if (shelves.length === 0) return null;
  return (
    <View style={{ gap: spacing[8] }}>
      <View style={{ paddingHorizontal: spacing[16], gap: spacing[2] }}>
        <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
          Shop by shelf
        </Text>
        <Text variant="body12Regular" color={colors.text.secondary}>
          Live prices, with the cashback each store pays
        </Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="list"
        contentContainerStyle={{ paddingHorizontal: spacing[16], gap: spacing[8] }}
      >
        {shelves.map((s) => (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            accessibilityLabel={`${titleCase(s.label)}, ${s.products} products`}
            onPress={() => onPressShelf(s)}
            style={({ pressed }) => ({
              minHeight: layout.hitTarget,
              paddingHorizontal: spacing[16],
              justifyContent: 'center',
              borderRadius: radius.full,
              borderWidth: borderWidth.thin,
              borderColor: colors.border.default,
              backgroundColor: colors.surface.default,
              transform: [{ scale: pressed ? motion.pressScale : 1 }],
            })}
          >
            <Text variant="body14SemiBold" color={colors.text.primary}>
              {titleCase(s.label)} <Text variant="body12Regular" color={colors.text.secondary}>{s.products}</Text>
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
