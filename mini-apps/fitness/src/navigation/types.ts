/**
 * Navigator param lists.
 * Kept in a separate file so screens can `import type` them without
 * pulling in the navigator implementations (avoids circular deps).
 */
import type { NavigatorScreenParams } from '@react-navigation/native';
import type { ProductType, ProductTag } from '../data/catalog/types';

/**
 * Accumulating state for one Missing Cashback claim, threaded through the flow
 * screens via nav params. Only serializable primitives (logo is a URI string,
 * not an ImageSourcePropType). Fields fill in as the user advances:
 *   retailers → {storeId,storeName,storeLogoUri,group,trackingSpeed}
 *   dates     → +exitDate, +exitId
 *   orderId   → +orderId
 *   amount    → +orderAmount, then submit → +queueId
 */
export interface McClaimDraft {
  storeId: string;
  storeName: string;
  storeLogoUri?: string;
  group: string; // A | B1 | B2 | C1 | C2 | D
  trackingSpeed: string;
  exitDate?: string;
  exitId?: string;
  orderId?: string;
  orderAmount?: string;
  queueId?: string;
}

export type RootStackParamList = {
  /** Lottie splash that plays once on app launch, then replaces itself
   *  with Login (replace, not navigate — user can't swipe back to it). */
  Splash: undefined;
  /** `login: true` opens the phone + OTP sheet straight away (used by the
   *  signed-out Earnings / Profile prompts). Dismissing it goes back. */
  Onboarding: { login?: boolean } | undefined;
  Login: undefined;
  Otp: { phone?: string; otpGuid?: string } | undefined;
  /** Animated greeting showpiece shown once after a fresh signup, then dissolves
   *  into MainTabs (auto-advance or tap). `name` is what the user just chose. */
  Greeting: { name: string };
  MainTabs: NavigatorScreenParams<TabParamList> | undefined;
  /** Notifications list reached from the Home header's bell (Figma 5784:25661). */
  Notifications: undefined;
  /** "We're here to help!" landing reached from the Profile "Get Help" row
   *  (Figma 3632:194974). */
  /** Help: FAQs + email. `orderId` when opened from an order (Need help). */
  GetHelp: { orderId?: string } | undefined;
  /** Withdrawals in progress / checking (Figma 79:4390, P0-09). */
  Withdrawals: undefined;
  /** Withdraw flow (nested native stack) — entry from Earnings. The stack
   *  starts at the method-select screen, which reads live earnings; no
   *  param needed. */
  WithdrawStack: undefined;
  /** A partner store's page (live CashKaro offer). `slug` is the offer's
   *  unique_identifier. */
  Store: { slug: string };
  /** A shelf of the product feed (a scraped search term, e.g. "creatine"). */
  Shelf: { shelf: string; label?: string };
  /** One product from the product feed. `id` is "partner:productId". */
  ProductPage: { id: string };
  /** Products in a category (Figma listing 45:14457). */
  ProductListing: { category: ProductType | 'all'; tag?: ProductTag };
  /** Search products, brands and stores (Figma 48:17137 / 48:17554). */
  Search: undefined;
  /** Up to 3 products side by side at the prices the user typed (Figma 79:727). */
  Compare: undefined;
  /** Product detail (Figma pdp 50:1088). */
  Product: { productId: string };
  /** "Taking you to {store}" (Figma 66:4359): shows 1.2 s, then opens `url`. */
  ClickOutTransition: { url: string; slug: string; name: string; offerLine?: string; logo?: string };
  /** A supplement brand: where it's sold (live store rates) and how the
   *  brand itself says to check a pack is authentic. */
  Brand: { brandId: string };
  /** Protein price-per-gram calculator; optionally preselects a product. */
  /** Product search + ₹ per gram. `type` preselects a category filter. */
  ProteinCalculator: { productId?: string; type?: ProductType } | undefined;
  /** "Check your tub" — list of brands with their own authenticity checks. */
  CheckTub: undefined;
  /** Every fitness store, optionally filtered to one kind. */
  AllStores: { kind?: string } | undefined;
  /** Missing-cashback help intake landing — "Did You Shop?" Yes/No (Figma
   *  3424:71413). New flow entry from Profile / Earnings / Get Help. */
  MissingCashbackHelp: undefined;
  /** No-visits state reached from "Did You Shop? → Yes" when the retailer
   *  list is empty (Figma 3632:194517). */
  MissingCashbackOops: undefined;
  /** "Did You Shop?" missing-cashback ticket list (Profile → Missing Cashback).
   *  `backTo` controls the header back arrow: 'orders' (default) lands on the
   *  Orders list — correct when arriving at the END of the raise-a-claim flow;
   *  'back' does a plain goBack() — correct when opened from the Earnings /
   *  Profile "Missing Cashback" menu row. */
  MissingCashbackDidYouShop: { backTo?: 'orders' | 'back' } | undefined;
  /** Retailer list — flow entry, "Where did you shop?" v2 (Figma 4129:23675). */
  MissingCashbackWhereDidYouShop: undefined;
  /** Month/date picker — "Choose the date" v2 (Figma 4129:23861). */
  MissingCashbackChooseDate: { draft: McClaimDraft };
  /** Enter order ID — validates against the store's order-id format (4129:25275). */
  MissingCashbackEnterOrderId: { draft: McClaimDraft };
  /** Enter order amount, then submit to the queue (Figma 4129:25287). */
  MissingCashbackEnterAmount: { draft: McClaimDraft };
  /** B1: new-vs-existing user (PUT user_type) (Figma 4129:25311). */
  MissingCashbackNewUserCheck: { draft: McClaimDraft };
  /** C1: category select (PUT category; "Other" → invoice). */
  MissingCashbackCategorySelect: { draft: McClaimDraft };
  /** C1-"Other" / C2: invoice upload → raise ticket. */
  MissingCashbackInvoiceUpload: { draft: McClaimDraft };
  /** After a ticket is raised — "allow 8–10 business days". */
  MissingCashbackTicketSuccess: { ticketId?: string } | undefined;
  /** Submit result — cashback tracked / added to queue / under auto-tracking. */
  MissingCashbackResult: {
    variant: 'tracked' | 'queued' | 'tracking';
    title: string;
    message: string;
    cashbackId?: number;
  };
  /** Orders list (Figma 4049:131896). */
  OrdersList: undefined;
  /** Order detail — one screen (Figma 3834:51156 + states). `id` fetches the
   *  live order via `/users/orders/:id`; without it the screen shows an
   *  error state, never sample data. */
  OrdersDetail: { id?: string } | undefined;
  /** Privacy Policy page reached from Profile → Privacy Policy (Figma
   *  3685:197516). Includes the Play-Store-required Usage Access disclosure. */
  PrivacyPolicy: undefined;
};

export type TabParamList = {
  Home: undefined;
  Tools: undefined;
  Earnings: undefined;
  Profile: undefined;
};

/**
 * Withdraw flow (nested under the RootStack `WithdrawStack` route).
 *   WithdrawMethodSelect → (UPI)  WithdrawEnterUPI → WithdrawVerifyOTP ┐
 *                       → (gift)  WithdrawGiftCard ────────────────────┴→ WithdrawSuccess
 * `amount` (₹) is the chosen bucket's value, threaded as the single
 * source of truth; `maskedMobile` is the OTP target on the verify screen;
 * `variant` selects the gift-card screen's masthead copy + bucket.
 */
export type WithdrawGiftCardVariant = 'cashback' | 'rewards' | 'combined';
export type WithdrawMethod = 'upi' | 'amazon' | 'flipkart' | 'bank';
export type WithdrawPaymentType = 'cashback' | 'rewards' | 'cashback_and_rewards';
/** Which method's terms the WithdrawTerms screen shows. */
export type WithdrawTermsVariant = 'upi' | 'bank' | 'amazon' | 'flipkart';

/**
 * Everything the OTP screen needs to submit the payment after verifying.
 * Serializable only (carried as a nav param).
 */
export interface WithdrawDraft {
  method: WithdrawMethod;
  paymentType: WithdrawPaymentType;
  amount: number;
  paymentMethodId: number;
  upiId?: string;
  email?: string;
  mobile?: string;
}

export type WithdrawStackParamList = {
  WithdrawMethodSelect: undefined;
  // Detail screens — receive the bucket amount + paymentType; the
  // payment_method_id is read from usePaymentInfo inside the screen.
  WithdrawEnterUPI: { amount: number; paymentType: WithdrawPaymentType };
  WithdrawAmazon: { amount: number; paymentType: WithdrawPaymentType };
  WithdrawFlipkart: { amount: number; paymentType: WithdrawPaymentType };
  // Gift-card chooser for the rewards / combined buckets.
  WithdrawGiftCard: { amount: number; variant: WithdrawGiftCardVariant };
  // Shared OTP screen — verifies, then submits `draft`.
  WithdrawVerifyOTP: {
    draft: WithdrawDraft;
    otpGuid: string;
    maskedMobile: string;
  };
  WithdrawSuccess: { amount: number; method: WithdrawMethod; destination?: string };
  /** Method-specific terms & conditions (reached from each detail screen's
   *  consent link). `variant` picks which copy to show. */
  WithdrawTerms: { variant: WithdrawTermsVariant };
};
