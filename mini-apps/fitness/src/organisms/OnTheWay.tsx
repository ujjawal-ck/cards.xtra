/**
 * OnTheWay — Wallet's list of pending orders: store, amount, status and the
 * "expected" line the API gives for each order. "Tracked" is a calm, finished
 * state: nothing here promises money, and the expected wording is the API's
 * own (a range or a date it supplies), never ours. Hidden when there are none.
 */
import React from 'react';
import { View, Pressable } from 'react-native';
import { Text, StatusBadge, RemoteImage } from '../atoms';
import { colors, spacing, radius, borderWidth, elevation, motion, layout, mediaSize } from '../tokens';
import type { OrderListRow } from '../api/ordersMapper';
import { useOrderDetail } from '../query/useOrderDetail';

const MAX_ROWS = 3;

function Row({ order, first, onPress }: { order: OrderListRow; first: boolean; onPress: () => void }) {
  // The list payload has no dates; the detail call does ("expected by …").
  const { data: detail } = useOrderDetail(order.id);
  const store = order.merchantName || 'Order';
  const expected = detail?.expectedText ?? '';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${store}, ${order.amount}, ${order.status ?? 'pending'}${expected ? `, ${expected}` : ''}`}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: layout.hitTarget,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing[12],
        paddingVertical: spacing[12],
        borderTopWidth: first ? 0 : borderWidth.thin,
        borderTopColor: colors.border.subtle3,
        transform: [{ scale: pressed ? motion.pressScaleCard : 1 }],
      })}
    >
      <View
        style={{
          width: mediaSize[40],
          height: mediaSize[40],
          borderRadius: radius.sm,
          borderWidth: borderWidth.thin,
          borderColor: colors.border.default,
          backgroundColor: colors.surface.default,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <RemoteImage source={order.logoSrc} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
      </View>
      <View style={{ flex: 1, gap: spacing[2] }}>
        <Text variant="body14SemiBold" color={colors.text.primary}>
          {store}
        </Text>
        {expected ? (
          <Text variant="body12Regular" color={colors.text.secondary}>
            {expected}
          </Text>
        ) : null}
      </View>
      <View style={{ alignItems: 'flex-end', gap: spacing[4] }}>
        <Text variant="body14SemiBold" color={colors.text.primary}>
          {order.amount}
        </Text>
        {order.status ? <StatusBadge status={order.status} size="pill" /> : null}
      </View>
    </Pressable>
  );
}

export interface OnTheWayProps {
  orders: OrderListRow[];
  onPressOrder: (id: string) => void;
  onSeeAll: () => void;
}

export function OnTheWay({ orders, onPressOrder, onSeeAll }: OnTheWayProps) {
  if (orders.length === 0) return null;
  const shown = orders.slice(0, MAX_ROWS);
  return (
    <View style={{ gap: spacing[8] }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <Text variant="heading18SemiBold" color={colors.text.primary} accessibilityRole="header">
          On the way
        </Text>
        {orders.length > MAX_ROWS ? (
          <Pressable accessibilityRole="link" onPress={onSeeAll} hitSlop={spacing[12]}>
            <Text variant="body14SemiBold" color={colors.action.tertiary.text}>
              See all {orders.length}
            </Text>
          </Pressable>
        ) : null}
      </View>
      <View
        style={{
          borderRadius: radius.xl,
          backgroundColor: colors.surface.default,
          paddingHorizontal: spacing[16],
          ...elevation.light.sm,
        }}
      >
        {shown.map((o, i) => (
          <Row key={o.id} order={o} first={i === 0} onPress={() => onPressOrder(o.id)} />
        ))}
      </View>
      <Text variant="body12Regular" color={colors.text.secondary}>
        Pending cashback is not withdrawable until the store confirms it.
      </Text>
    </View>
  );
}
