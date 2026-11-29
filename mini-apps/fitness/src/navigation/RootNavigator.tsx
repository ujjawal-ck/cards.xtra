/**
 * RootNavigator — top-level native stack.
 *   Splash -> Onboarding (login/OTP bottom sheet) -> MainTabs
 *
 * FoundationCheck (design-token verification screen) is registered in
 * development builds only, so it can never ship to users.
 *
 * Headers are off everywhere: the four-screen flow uses custom branded
 * headers / hero sections per the Figma spec.
 */
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { StaggeredEntrance } from '../organisms';
import { colors } from '../tokens';
import type { RootStackParamList } from './types';
import { SplashScreen } from '../screens/SplashScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { GreetingScreen } from '../screens/GreetingScreen';
import { WithdrawStack } from './WithdrawStack';
import { MissingCashbackHelp } from '../screens/MissingCashbackHelp';
import { MissingCashbackOops } from '../screens/MissingCashbackOops';
import { MissingCashbackDidYouShop } from '../screens/MissingCashbackDidYouShop';
import { MissingCashbackWhereDidYouShop } from '../screens/MissingCashbackWhereDidYouShop';
import { MissingCashbackChooseDate } from '../screens/MissingCashbackChooseDate';
import { MissingCashbackEnterOrderId } from '../screens/MissingCashbackEnterOrderId';
import { MissingCashbackEnterAmount } from '../screens/MissingCashbackEnterAmount';
import { MissingCashbackNewUserCheck } from '../screens/MissingCashbackNewUserCheck';
import { MissingCashbackCategorySelect } from '../screens/MissingCashbackCategorySelect';
import { MissingCashbackInvoiceUpload } from '../screens/MissingCashbackInvoiceUpload';
import { MissingCashbackTicketSuccess } from '../screens/MissingCashbackTicketSuccess';
import { MissingCashbackResult } from '../screens/MissingCashbackResult';
import { OrdersList } from '../screens/OrdersList';
import { OrdersDetail } from '../screens/OrdersDetail';
import { PrivacyPolicyScreen } from '../screens/PrivacyPolicyScreen';
import { GetHelpScreen } from '../screens/GetHelpScreen';
import { StoreScreen } from '../screens/StoreScreen';
import { WithdrawalsScreen } from '../screens/WithdrawalsScreen';
import { ProductScreen } from '../screens/ProductScreen';
import { ProductListingScreen } from '../screens/ProductListingScreen';
import { ShelfScreen } from '../screens/ShelfScreen';
import { ProductPageScreen } from '../screens/ProductPageScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { CompareScreen } from '../screens/CompareScreen';
import { ClickOutTransitionScreen } from '../screens/ClickOutTransitionScreen';
import { BrandScreen } from '../screens/BrandScreen';
import { ProteinCalculatorScreen } from '../screens/ProteinCalculatorScreen';
import { CheckTubScreen } from '../screens/CheckTubScreen';
import { AllStoresScreen } from '../screens/AllStoresScreen';
import { TabNavigator } from './TabNavigator';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Screens that own their own entrance and must NOT get the generic settle:
// the splash/auth flow (bespoke gradients + lottie + keyboard handling) and
// MainTabs (each tab runs its own staggered cascade — wrapping the navigator
// would re-settle the whole tab UI, floating nav included, on every pop-back).
const NO_ENTRANCE = new Set<string>([
  'Splash',
  'FoundationCheck',
  'Onboarding',
  // The post-OTP greeting handoff owns its own entrance + cross-fades.
  'Greeting',
  'MainTabs',
]);

// The post-OTP handoff (OTP → Greeting → MainTabs) must read as
// one continuous moment: clean cross-fades, no header, no swipe-back, and a
// warm card background so no white edge shows mid-fade (each screen also paints
// its own full-bleed greeting gradient).
const HANDOFF_OPTIONS = {
  animation: 'fade',
  gestureEnabled: false,
  contentStyle: { backgroundColor: colors.surface.default },
} as const;

export function RootNavigator() {
  return (
    <Stack.Navigator
      id={undefined}
      initialRouteName="Splash"
      // Every pushed content screen settles into place (rise + a whisper of
      // scale) after the native slide finishes — no opacity fade here, which
      // would show the screen underneath through it mid-slide. Replays on
      // focus, so popping back to a screen re-settles it.
      screenLayout={({ route, children }) =>
        NO_ENTRANCE.has(route.name) ? (
          children
        ) : (
          <StaggeredEntrance fill fade={false} rise={14} duration={340}>
            {children}
          </StaggeredEntrance>
        )
      }
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="Splash"
        component={SplashScreen}
        // Crossfade for the splash → Login handoff so there's no
        // sideways slide breaking the cinematic moment.
        options={{ animation: 'fade' }}
      />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen
        name="Greeting"
        component={GreetingScreen}
        options={HANDOFF_OPTIONS}
      />
      {/* Cross-fade into the app so the greeting dissolves into Home (rather
          than sliding) on the Greeting → MainTabs reset. */}
      <Stack.Screen
        name="MainTabs"
        component={TabNavigator}
        options={{ animation: 'fade' }}
      />
      <Stack.Screen name="GetHelp" component={GetHelpScreen} />
      <Stack.Screen name="Withdrawals" component={WithdrawalsScreen} />
      <Stack.Screen name="Product" component={ProductScreen} />
      <Stack.Screen name="ProductListing" component={ProductListingScreen} />
      <Stack.Screen name="Shelf" component={ShelfScreen} />
      <Stack.Screen name="ProductPage" component={ProductPageScreen} />
      <Stack.Screen name="Compare" component={CompareScreen} />
      <Stack.Screen name="Search" component={SearchScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name="WithdrawStack" component={WithdrawStack} />
      <Stack.Screen name="Store" component={StoreScreen} />
      <Stack.Screen
        name="ClickOutTransition"
        component={ClickOutTransitionScreen}
        options={{ animation: 'fade', gestureEnabled: false }}
      />
      <Stack.Screen name="Brand" component={BrandScreen} />
      <Stack.Screen name="ProteinCalculator" component={ProteinCalculatorScreen} />
      <Stack.Screen name="CheckTub" component={CheckTubScreen} />
      <Stack.Screen name="AllStores" component={AllStoresScreen} />
      <Stack.Screen
        name="MissingCashbackHelp"
        component={MissingCashbackHelp}
      />
      <Stack.Screen
        name="MissingCashbackOops"
        component={MissingCashbackOops}
      />
      <Stack.Screen
        name="MissingCashbackDidYouShop"
        component={MissingCashbackDidYouShop}
      />
      <Stack.Screen
        name="MissingCashbackWhereDidYouShop"
        component={MissingCashbackWhereDidYouShop}
      />
      <Stack.Screen
        name="MissingCashbackChooseDate"
        component={MissingCashbackChooseDate}
      />
      <Stack.Screen
        name="MissingCashbackEnterOrderId"
        component={MissingCashbackEnterOrderId}
      />
      <Stack.Screen
        name="MissingCashbackEnterAmount"
        component={MissingCashbackEnterAmount}
      />
      <Stack.Screen
        name="MissingCashbackNewUserCheck"
        component={MissingCashbackNewUserCheck}
      />
      <Stack.Screen
        name="MissingCashbackCategorySelect"
        component={MissingCashbackCategorySelect}
      />
      <Stack.Screen
        name="MissingCashbackInvoiceUpload"
        component={MissingCashbackInvoiceUpload}
      />
      <Stack.Screen
        name="MissingCashbackTicketSuccess"
        component={MissingCashbackTicketSuccess}
        // Claim already submitted: no iOS swipe back into the filled form
        // (Android Back is handled by useExitToClaims).
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="MissingCashbackResult"
        component={MissingCashbackResult}
        // Claim already submitted: no iOS swipe back into the filled form
        // (Android Back is handled by useExitToClaims).
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="OrdersList" component={OrdersList} />
      <Stack.Screen name="OrdersDetail" component={OrdersDetail} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
    </Stack.Navigator>
  );
}
