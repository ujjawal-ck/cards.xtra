/**
 * useClickOut — the single way the app opens a store "Shop & Earn" link, so
 * every click can be traced to the CashKaro user (spec §3.3).
 *
 *   1. No link → nothing opens; `clickout_blocked {reason:'no_url'}`. (The
 *      store page disables its CTA and says so before it gets here.)
 *   2. Signed out → EarnLoginSheet "Log in to earn cashback":
 *        - Log in: the target is saved (lib/clickOutStore, 30 min) and the
 *          store page offers "Continue to {store}" after login (P0-06).
 *        - Shop without cashback: opens the plain link, no tracking promise.
 *   3. Signed in → resolve the CashKaro user id (refetch if needed). Can't →
 *      Dialog "Couldn't start cashback tracking" with Try again; never an
 *      unattributed link.
 *   4. "Before you shop" tips (first 3 taps, then monthly per store, P1-04).
 *   5. Build the tracked link, log CLICK_OUT, record the visit, then the
 *      "Taking you to {store}" screen opens it (and handles open failure).
 *
 * Returns `openClickOut`, `offerResume` and `clickOutSheets` (render once).
 */
import React, { useCallback, useRef } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Text, Icon } from '../atoms';
import type { IconName } from '../atoms';
import { EarnLoginSheet } from '../organisms/EarnLoginSheet';
import type { EarnLoginSheetRef } from '../organisms/EarnLoginSheet';
import { useAuth } from '../auth/AuthContext';
import { useProfile } from '../query/useProfile';
import { analytics, Events } from '../analytics';
import type { RootStackParamList } from '../navigation/types';
import { colors, spacing, iconSize } from '../tokens';
import { openUrl } from './openUrl';
import { buildClickOutUrl, newClickId } from './clickOut';
import { dialog } from './dialog';
import {
  saveResumeTarget,
  loadResumeTarget,
  clearResumeTarget,
  shouldShowPreClick,
} from './clickOutStore';

export interface ClickOutTarget {
  kind: 'store';
  /** The store's cashback_url. */
  url?: string | null;
  slug: string;
  /** Clean store name (storeDisplayName). */
  name: string;
  /** Store logo URL, for the transition screen. */
  logo?: string;
  /** "Flat 7% cashback on MuscleBlaze" — transition screen and resume dialog. */
  offerLine?: string;
  /** "7%" / "up to 3%" — the "Shop & Earn {rate}" label. */
  rateLabel?: string;
}

function shopLabel(target: ClickOutTarget): string {
  return target.rateLabel ? `Shop & Earn ${target.rateLabel}` : 'Shop & Earn';
}

function TipRow({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: spacing[12] }}>
      <Icon name={icon} size={iconSize[20]} color={colors.action.tertiary.text} />
      <View style={{ flex: 1, gap: spacing[2] }}>
        <Text variant="body14SemiBold" color={colors.text.primary}>
          {title}
        </Text>
        <Text variant="body12Regular" color={colors.text.secondary}>
          {body}
        </Text>
      </View>
    </View>
  );
}

export function useClickOut() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { status } = useAuth();
  const profileQ = useProfile();
  const sheetRef = useRef<EarnLoginSheetRef>(null);
  const pending = useRef<ClickOutTarget | null>(null);

  const go = useCallback(
    (target: ClickOutTarget, userId: string) => {
      const clickId = newClickId();
      const built = buildClickOutUrl((target.url ?? '').trim(), { userId, clickId });
      analytics.track(Events.CLICK_OUT, {
        kind: target.kind,
        item_id: target.slug,
        item_name: target.name,
        click_id: clickId,
        attributed: built.attributed,
        link_type: built.linkType,
      });
      navigation.navigate('ClickOutTransition', {
        url: built.url,
        slug: target.slug,
        name: target.name,
        offerLine: target.offerLine,
        logo: target.logo,
      });
    },
    [navigation],
  );

  const openClickOut = useCallback(
    async (target: ClickOutTarget): Promise<void> => {
      if (!(target.url ?? '').trim()) {
        analytics.track(Events.CLICKOUT_BLOCKED, { surface: 'store', reason: 'no_url', item_id: target.slug });
        return;
      }

      if (status !== 'authenticated') {
        pending.current = target;
        sheetRef.current?.present();
        return;
      }

      let userId = profileQ.data?.id;
      if (!userId) {
        try {
          userId = (await profileQ.refetch()).data?.id;
        } catch {
          userId = undefined;
        }
      }
      if (!userId) {
        analytics.track(Events.CLICKOUT_BLOCKED, { surface: 'store', reason: 'no_user_id', item_id: target.slug });
        dialog.show({
          type: 'dual',
          media: 'connection',
          title: 'Couldn’t start cashback tracking',
          body: 'We couldn’t confirm your account, so the cashback wouldn’t be tracked. Check your connection and try again.',
          secondaryLabel: 'Not now',
          primaryLabel: 'Try again',
          onPrimary: () => void openClickOut(target),
        });
        return;
      }

      const uid = String(userId);
      if (await shouldShowPreClick(target.slug)) {
        analytics.track(Events.PRECLICK_GUIDE_VIEW, { item_id: target.slug });
        dialog.show({
          type: 'single',
          haptic: 'light',
          title: `Before you shop on ${target.name}`,
          content: (
            <View style={{ gap: spacing[16] }}>
              <TipRow
                icon="cart-outline"
                title="Finish your order in this browser tab"
                body={`If the ${target.name} app opens, go back and order in the browser.`}
              />
              <TipRow
                icon="desc-exclamation"
                title="Don’t use coupons that aren’t on this page"
                body="Other coupon codes can cancel your cashback."
              />
              <TipRow
                icon="clock-outline"
                title="Cashback shows as pending within 72 hours"
                body={`It confirms after ${target.name}’s return period.`}
              />
            </View>
          ),
          primaryLabel: shopLabel(target),
          onPrimary: () => go(target, uid),
        });
        return;
      }
      go(target, uid);
    },
    [status, profileQ, go],
  );

  /**
   * After login: if this store was the guest's pending Shop & Earn, offer to
   * continue (Figma 83:19122). Call when the store page is focused and the
   * user is signed in.
   */
  const offerResume = useCallback(
    async (target: ClickOutTarget) => {
      if (status !== 'authenticated') return;
      const saved = await loadResumeTarget();
      if (!saved || saved.slug !== target.slug) return;
      await clearResumeTarget();
      dialog.show({
        type: 'dual',
        media: 'success',
        haptic: 'success',
        title: 'You’re in',
        body: `${target.offerLine ? `${target.offerLine}. ` : ''}Continue to ${target.name} to earn cashback on this order.`,
        secondaryLabel: 'Not now',
        primaryLabel: `Continue to ${target.name}`,
        onPrimary: () => {
          analytics.track(Events.LOGIN_RESUME_CONTINUE, { item_id: target.slug });
          void openClickOut(target);
        },
      });
    },
    [status, openClickOut],
  );

  const clickOutSheets = (
    <EarnLoginSheet
      ref={sheetRef}
      kind="store"
      onLogin={() => {
        const target = pending.current;
        pending.current = null;
        if (target) void saveResumeTarget({ slug: target.slug, name: target.name, rateLine: target.offerLine });
        navigation.navigate('Onboarding', { login: true });
      }}
      onContinue={() => {
        // Shop without cashback: the plain link, no tracking promise.
        const target = pending.current;
        pending.current = null;
        if (!target) return;
        analytics.track(Events.CLICK_OUT, {
          kind: target.kind,
          item_id: target.slug,
          item_name: target.name,
          attributed: false,
        });
        openUrl(target.url);
      }}
    />
  );

  return { openClickOut, offerResume, clickOutSheets };
}
