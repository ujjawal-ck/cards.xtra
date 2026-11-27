# PLAN: GainKaro (working name), powered by CashKaro

**Status:** Final war-room plan, v1.0. Written Fri 27 Nov 2026 by the war-room chair.
**Built from:** the 11 memos in [`war-room/`](war-room/README.md). Where this file and a memo differ, this file wins.
**Fixed founder decisions (not reopened here):** same CashKaro mini-app API; deals plus light tools, no tracker; new brand "powered by CashKaro"; separate Expo app in `mini-apps/fitness/`; Firebase is the only own backend; zero paid budget; founder plus Claude, MVP in about 4 build weeks.

Labels: **Estimate** = a number worked out from stated assumptions. **Assumption** = not checked. **Verify** = a platform or legal fact to confirm from the source. **Ask CK** = only CashKaro can answer.

---

## 0. The plan in ten lines

1. **What it is:** the app that tells an Indian gym-goer which store pays cashback on *their* brand, what the protein costs per gram on the label, and how to check the tub with the brand's own check. Then it sends them out through one CashKaro-tracked path.
2. **Hero feature:** "Where to buy [brand]": live per-brand cashback rates per store, 0% shown as 0%. It runs on live API data, not on prices someone typed in.
3. **Primary user:** Kabir, the serious lifter (buys a 2 kg tub monthly; one order clears the ₹250 withdrawal minimum).
4. **No stored prices in the app at launch.** Users type the price they see; we do the maths. Dated prices live in a monthly web index, where a date reads as a date.
5. **No Firestore, no Cloud Functions, no paid Firebase plan.** The catalogue ships inside the app and updates through Remote Config.
6. **Click-outs open per store:** Chrome Custom Tab plus a warning for web-only stores (MuscleBlaze, HealthKart, Nutrabay, Decathlon); the normal system open for stores whose app orders track (Amazon, Flipkart, once confirmed).
7. **The 4-week clock starts at API proof, not on a date.** Before that, Claude builds only what doesn't need the API, and the founder starts the content and channel work.
8. **Launch:** quiet on Play around Mon 11 Jan 2027; loud (CashKaro push, trainer pilot, Reddit) only at an announced sale, and only once tracking is proven.
9. **North star:** Monthly Tracked Buyers, always split into new-to-CashKaro and existing CashKaro users, judged against a 10% CRM holdout.
10. **Kill rule agreed now:** at day 90, if MTB < 300 and click-to-order < 3%, or the holdout shows no extra fitness orders, fold the tools into the CashKaro app and stop the standalone app.

---

## 1. Promise, positioning, name

### One-line promise
> **See which store pays cashback on your protein, what it costs per gram on the label, and how to check your tub.**

Short taglines to test in the week-0 calls (pick one by 11 Dec):
- "Price per gram. Where to buy. Cashback on top."
- "Which store pays cashback on your protein?"

The draft tagline "Real protein. Real price per gram." is dropped. We can't vouch for "real", and ₹/g is per *label* gram (about 70% of 36 tested Indian protein products had less protein than labelled; research §5).

### Positioning
For Indian gym-goers who buy supplements every month and worry about fakes and overpaying, [Name] is the CashKaro-powered app that shows which store pays cashback on your brand, the ₹/g on the label, and the brand's own authenticity check. Brand apps only sell their own range. General cashback sites (Zingoy, Cashaly, ShopBack) pay similar rates but know nothing about fitness. We don't win on rate; we win on being the **clearest**: honest 0% rows, per-brand rates, dated facts.

**We are not:** a workout or diet tracker, a store, a judge of products (we never say "fake" or "genuine"), a health adviser, or an iOS app in v1.

**Banned in all copy (app, push, listing, channel, creator briefs):** real, genuine (as a promise), best, cheapest, guaranteed, lean, shred, tone, bulky, burn, boost, "builds muscle". `catalog:check` and a string lint test block them in code.

### Brand name

| | Name | Why | Risk |
|---|---|---|---|
| **Recommended** | **GainKaro** (availability unverified) | Part of the CashKaro/EarnKaro family, so CashKaro users trust it on sight. "Gain karo" = make gains / make a profit. Covers protein, equipment, activewear | Two panel voices read it as "bulking/bro". Needs CashKaro brand sign-off for "Karo" and an IP India search |
| Alternate 1 | **Scoop.xtra** (availability unverified) | Same family as Cards.xtra; neutral tone; "scoop" = protein scoop and "the inside scoop" | Feels protein-only |
| Alternate 2 | **Gramwise** (availability unverified) | Names the price-per-gram idea | Similar "-wise" supplement apps exist; less clearly Indian |
| Alternate 3 | **ProteinKaro** (availability unverified) | Very clear | Too narrow for equipment and activewear |

Rejected: Stackd, LiftWise (taken on the App Store); Gains.xtra, Reps.xtra (crowded search terms).
**Decision rule:** test GainKaro vs Scoop.xtra with at least 4 women and 4 men in the week-0 calls. If at least half the women reject GainKaro, choose Scoop.xtra. Otherwise GainKaro. Final by **Fri 11 Dec**, because the Android package id is permanent from the first Play upload.

---

## 2. User personas

All names are fictional. Spend figures are assumptions from the research, to be checked in 10–15 user calls.

| Persona | Who | Buys | Installs for | Stays for | What the MVP gives them |
|---|---|---|---|---|---|
| **Kabir, Serious Lifter (PRIMARY)** | 27, software engineer, Bengaluru. ₹4–7k/month on supplements | 2 kg whey monthly (ON, MB Biozyme, Isopure), creatine; brand sites, HealthKart, Nutrabay | Per-brand cashback per store, honest 0% rows, ₹/g on the label | Sale alerts for his stores, "expected by" dates, cashback ₹250+ per order | Where to buy, calculator, store page with rate rows, sale alerts |
| **Aarav, Hostel Beginner (secondary)** | 20, student, Indore (Tier 2). ₹800–2k/month | 250 g creatine, 1 kg budget whey (Nakpro, AS-IT-IS, Avvatar); mostly Amazon/Flipkart in sales | "How do I check my tub?", ₹/g for budget tubs | ₹250 progress bar, sale alerts, Hindi share text | Check-your-tub guide incl. an Amazon/Flipkart section, 10 budget products in the catalogue, Amazon opening in the Amazon app |
| **Vikram, Trainer-Creator (pilot)** | 31, trainer, ~25K Instagram, Jaipur | Shapes 15–25 clients' purchases | One link clients can use | Money he can see | A tagged Play link and the guide pages. **No stack page**: his EarnKaro link pays him about 4x more today |
| **Ishita, Women's Fitness Buyer** | 26, analyst, Pune | Whey or plant protein, OZiva, Wellbeing; Nykaa, brand sites | ₹/g that exposes the "for her" premium | Neutral tone, filters | 6 women's/plant products, plant / lactose-free / veg filters. No "women's corner" |
| **Neha, Home-Workout Pro** | 34, Gurugram | Lumpy equipment buys at Decathlon/Amazon | Big-sale alerts | Seasonal only | Sale alerts. Nothing else is designed for her; her numbers are reported separately |
| **Sameer, CashKaro Deal Hunter** | 38, Lucknow, existing CK user | Whatever pays most that week | A CashKaro push | Reliable tracking, a claim path | Same account and balance; "Report missing cashback" on day 1. Counted separately (moved, not new) |

**Primary persona for MVP: Kabir.** He clears ₹250 in one order, buys monthly, and is the person who posts the ₹/g table on r/IndianFitness. Every screen must work for him first; the catalogue mix and filters make sure Aarav and Ishita aren't shut out.

---

## 3. Core loop and growth loops

### Core loop
```
Need          Compare                      Check                  Buy                         Wait                      Earn                 Return
"I need   ->  Where to buy [brand]:    ->  Brand's own check  ->  Shop & Earn              ->  Order shows pending   ->  Confirmed ->     ->  Sale alert for a
 whey"        live per-brand rates,        ("Check your tub")     (Custom Tab + warning        with "expected by"        withdraw (₹250       store they follow
              0% shown; ₹/g on label                              for web-only stores)         date (45–60 days)         progress bar)
```
**Weak point:** fitness stores confirm in 45–60 days. The "expected by" date on every pending order and the ₹250 bar carry the user through that wait.

### Growth loops (honest K-factor: 0.05–0.15, estimate)
Channels do the heavy lifting; loops make each channel go 5–15% further.

| # | Loop | Trigger → share → receiver | When | Notes |
|---|---|---|---|---|
| 1 | **Share a result** | Calculator or Where-to-buy result → "Share" → WhatsApp text (English or Hindi) with a Play link tagged `utm_source=share_ppg&utm_campaign=<share code>` | Launch (MUST) | Text only at MVP: no hosted page, no App Links. An image card is the first SHOULD item |
| 2 | **Owned channel + web index** | Founder's Telegram/WhatsApp channel and the monthly ₹/g web index → posts link to CashKaro store pages and the Play listing | Starts Mon 30 Nov, before the app | Same catalogue files feed the app, the index and the posts |
| 3 | **Sale alerts that get forwarded** | Announced sale → console push to `sale_<storeKey>` → user forwards the sale to a gym group | Launch | No price figures in any push |
| 4 | **"I got ₹X back" receipt** | First withdrawal → opt-in card with the exact paid amount from `/users/earnings` | Month 3 (first confirmations land then) | Strongest proof a cashback app has |
| — | Trainer stack pages, gym-buddy invite | — | LATER | Need EarnKaro creator credit / confirmed `referral_user` rules first |

---

## 4. MVP scope

### MUST (no launch without these)

| Item | Data source |
|---|---|
| Phone + OTP login, guest browsing; **click-out continues after login** (a "Continue to [store]" button after OTP, never an unattributed open) | CashKaro auth API |
| Fitness store directory by kind (Supplements, Equipment, Activewear, Wellness); stores with a flat rate under ₹25 kept off home cards | CashKaro API live rates; which CK stores count as fitness from `catalog/stores.csv` |
| Store page: live rate, rate rows, confirmation days, web-only badge, coupons | CashKaro store page API #16 (Tier B). Tier A fallback: headline rate, "Rates vary by brand: see store" for multi-brand stores |
| **One click-out path** through `useClickOut`: per-store opener, warning sheet on a user's first 3 web-only click-outs then once a month per store | CK tracked `cashback_url` / tracking host; web-only flag from API #16, else `stores.csv` (cautious value wins) |
| **Where to buy [brand]** (about 15 brands): stores that sell the brand, ranked by live per-brand rate, 0% shown as 0%, stores without a rate row sorted last as "See rates on store" | Live CK rate rows + `catalog/brand-stores.csv` (which stores carry the brand, checked and dated by the founder) |
| **₹/g calculator** (bring your own price): pick from 30 products, type the price you see, get ₹/g "per label claim"; cashback shown as a separate line ("+ about ₹294 back, est., confirms in ~45 days if not returned") only where a rate row exists | `catalog/products.csv` label facts (source URL + date per row) + the user's typed price + live CK rate row. No stored price |
| Catalogue mix: ~10 premium, ~10 budget, ~6 women's/plant, ~4 creatine. **No pre-workouts, fat burners, "test boosters", SARMs** | `catalog:check` enforces a type allowlist |
| Filters: plant, lactose-free, veg, type | Tags in `products.csv` |
| **Check your tub** guide per brand: the brand's own check (e.g. ON TRU Seal → authenticateon.in), sellers listed **only if the brand publishes the list** (linked, dated), an "If you bought on Amazon or Flipkart" section, "We don't test products" footer | `catalog/verify-guides.csv`, written from brands' own pages |
| Sale alerts: announced sales only (each with a source), per-store opt-in, sent by hand from the Firebase console, English and Hindi topics | `catalog/sales.csv` + FCM topics |
| Earnings: balance, ₹250 progress bar, orders with "expected by", order detail, withdraw (UPI / Amazon / Flipkart) | CashKaro API (copied from Cards.xtra) |
| "Report missing cashback" row (opens CashKaro's real claim page; in-app flow behind a flag) | CashKaro |
| "Delete account" row → CashKaro's real web deletion page | CashKaro (launch blocker if none exists) |
| Share (text + tagged Play link) from calculator and Where to buy | — |
| Remote Config kill switches; analytics funnel; Crashlytics | Firebase |

### SHOULD (only if weeks 3–4 are green; first cut if late)
1. **Image share card** (`react-native-view-shot`, ~1.5 days): "per label claim", cashback on a separate line, date, small "powered by CashKaro". Needs legal review (part of the 4-item review).
2. **In-app missing-cashback flow** switched on (it's copied behind a flag in week 4; turned on only after a CashKaro engineer review and one real claim test).
3. **Coupon line** on the store page ("Using a coupon keeps cashback: yes / no"), only once CashKaro states the rule. Until then, no line at all.

### LATER (with the signal that brings each forward)

| Item | Signal |
|---|---|
| In-app price board (stored, dated prices; max age 3 days, 24 h during sales) | A named person other than the founder keeps the price routine on time for 4 straight weeks |
| "Suspiciously cheap" warning | Comes with the price board (needs a fresh reference price) |
| Trainer stack pages | EarnKaro confirms creator credit on in-app orders (or decision 7 funds a bounty) |
| Restock prompt on a pending order, combined with the next announced sale | Answer rate above 20% in a small test |
| "Expected by" local reminder; cashback-confirmed push | `expo-notifications` coexistence checked; CK can send to our Firebase project |
| Price-drop alerts | A real product price feed (Ask CK: do affiliate networks already send feeds?) |
| App Links + share landing pages on Firebase Hosting | A CashKaro subdomain and both signing fingerprints |
| Gym-buddy invite (a Profile row only) | `referral_user` confirmed, payout only after a confirmed first order |
| Android share target (share from the Amazon app into ours) | Week-0 calls say it would be used |
| "A ₹1,000 order here adds about ₹70 (est.)" on store pages | v1.1 polish |
| Hindi UI, home-gym kits, widget, cashback-guard nudge, iOS | Unchanged from the memos |

### CUT entirely
Founder-written stacks (including a "women's" stack), app shortcuts, the reminders screen, Cloud Functions and the Blaze plan, Firestore at MVP, CashKaro store-page banners, featured/sponsored placement, the "Founding Trainer" badge and 72-hour trainer window, price figures in any push, any netted "effective price".

### The light-tools decision

| Tool idea | Decision | Where its data comes from |
|---|---|---|
| Protein price-per-gram compare | **KEEP as a bring-your-own-price calculator** | Label facts the founder copies once from brand pages (URL + date per row); the price is typed by the user; cashback line only from a live CK rate row |
| "Where to buy this brand" (new) | **KEEP, the hero** | Live CK rates and rate rows; dated brand → store map |
| "Is it genuine" checker | **KEEP as "Check your tub", a guide, never a verdict** | The brand's own published checks and seller lists, linked and dated |
| Sale alerts (new) | **KEEP** | Announced sales only, each with a source link |
| Price-drop alerts | **LATER** | No price feed exists; a weekly hand check is not an alert |
| Supplement stack builder | **CUT** (returns only as trainer pages) | No data; reads as health advice (FSSAI/ASCI) |
| Restock reminders | **LATER** | Users buy at sales, not on a schedule; needs a purchase answer we rarely get |

---

## 5. Screens and flows

Tabs: **Deals · Tools · Earnings · Profile**. 14 screens (plus the copied withdraw stack and the flagged missing-cashback screens).

| # | Screen | Tab | One line |
|---|---|---|---|
| 1 | Splash + one intro screen | — | The promise and "Get started" as a guest. One screen, not a carousel |
| 2 | Login (phone → OTP → name/email for new users) | — | Copied; returns to the pending store with "Continue to [store]" |
| 3 | Deals home | Deals | Store kinds, "Highest live rate in supplements" (ranked by live rate only), brand row into Where to buy |
| 4 | Store list by kind | Deals | Honest empty state per kind |
| 5 | Store page | Deals | Live rate, rate rows, confirms in ~X days, web-only badge, coupons, sale-alert toggle, Shop & Earn |
| 6 | Click-out sheet | — | One component: "Log in to earn" (guest) / "Finish in the browser" (web-only) / "App orders count here" |
| 7 | Where to buy [brand] | Deals, Tools | Stores that sell the brand, ranked by live per-brand rate, 0% shown, Shop & Earn per row, Share |
| 8 | Tools hub | Tools | ₹/g calculator, Check your tub |
| 9 | ₹/g calculator | Tools | Search the 30 products, filters, type a price, see ₹/g "per label claim" + cashback line, Share |
| 10 | Check your tub: brand list | Tools | About 10–15 brands |
| 11 | Check your tub: brand detail | Tools | Brand's own check, brand-published sellers, Amazon/Flipkart section, footer |
| 12 | Earnings | Earnings | Balance, ₹250 bar, orders with "expected by" → order detail |
| 13 | Withdraw stack | Earnings | Copied: method → UPI / Amazon / Flipkart → OTP → done |
| 14 | Profile | Profile | Account, sale alerts (per store, language), Report missing cashback, Delete account (link), help, legal, logout |

### Primary flows
- **F1, Kabir (logged in):** Deals home → brand row "ON" → Where to buy ON → sees (illustrative snapshot rates) Hyugalife 7%, Amazon "see rates on store", Nutrabay **0% on ON** → taps Shop & Earn on Hyugalife → warning sheet (if web-only) → Custom Tab → orders → days later Earnings shows "Pending, expected by 14 Mar".
- **F2, Aarav (guest, from a shared link):** Play install via tagged link → Tools → calculator → picks a budget 1 kg tub, types ₹1,249 → ₹/g per label claim → Check your tub → Shop & Earn on Amazon → "Log in to earn" → OTP → "Continue to Amazon" → Amazon app opens (app orders track) → ₹250 bar shows progress after the order is pending.
- **F3, sale alert:** Profile or store page → "Tell me when MuscleBlaze's sale starts" → our one-line explanation → Android permission prompt → console push "MuscleBlaze sale is live" → tap → store page → Shop & Earn.
- **F4, earn to withdraw:** Earnings → confirmed ≥ ₹250 → Withdraw → UPI → OTP → done. The in-app review prompt may appear here (never after a click-out).
- **F5, problem:** Profile → Report missing cashback → CashKaro's claim page (or the in-app flow if the flag is on).

---

## 6. Architecture

### 6.1 Folder layout
```
mini-apps/fitness/                 a complete Expo SDK 54 app; nothing imports from ../../
  App.js                           line 1: import 'react-native-gesture-handler';
  app.config.ts, eas.json, babel.config.js (reanimated plugin last), metro.config.js,
  tsconfig.json, jest.config.js, package.json, package-lock.json, .env.example, .easignore
  CLAUDE.md                        Cards.xtra rules, adapted (no BankKaro, catalogue rules added)
  README.md
  ci/github-ci.yml                 the future repo's workflow
  catalog/                         THE FOUNDER'S DATA (source of truth, in git)
    products.csv                   label facts: id, brandId, name, type, packG, servingG,
                                   proteinPerServingG, servings, tags, flavourNote, labelSourceUrl, labelCheckedOn
    stores.csv                     ckSlug, ckStoreId, name, kinds, appOrdersTrack (yes/no/unknown + source + date),
                                   multiBrand, couponKeepsCashback (unknown until CK answers)
    brand-stores.csv               brand → store, checkedOn, sellerListSource (brand's own list URL or empty), ckRateRowRef
    verify-guides.csv              brand's own check steps, officialUrl, sourceUrl, checkedOn
    sales.csv                      announced sales only: store, start, end, sourceUrl
    prices.csv                     web index only at MVP (monthly, dated, timed)
  tools/
    probe-api.ts                   read-only production probe (incl. ck-white-labels) + fixtures
    catalog-check.ts               zod schema + sense rules + type allowlist + banned words + mix warning
    catalog-publish.ts             builds catalog.json → bundles it, deploys Remote Config, writes web index
  web/                             generated ₹/g index + "how to check [brand]" pages (Firebase Hosting)
  docs/  PLAN.md, war-room/, decision.md, provenance.md, catalog-howto.md, device-checklist.md, size-log.md
  src/
    tokens/  atoms/  molecules/  organisms/  screens/  screens/withdraw/  navigation/
    api/        http/, cashkaro.ts, payments.ts, missingCashback*.ts, schemas/, mappers
    catalog/    snapshot.json (generated), schema.ts, loader.ts, pricing.ts (₹/g in paise, cashback estimate)
    alerts/     topic subscribe/unsubscribe, permission prompt, notification-tap routing
    query/  auth/  analytics/  experiments/  lib/  config/  assets/
```

**Liftability rules, each enforced by a check:** (1) a Jest test fails on any import that escapes the app folder; (2) `metro.config.js` sets `resolver.disableHierarchicalLookup = true` and points at the app's own `node_modules`, Jest `roots`/`modulePaths` match; (3) a root workflow `.github/workflows/fitness-ci.yml` runs only on `mini-apps/fitness/**` changes: `npm ci`, `typecheck`, `test`, `catalog:check`. **Commit 1:** add `"mini-apps"` to the root `tsconfig.json` `exclude`, or Cards.xtra CI goes red. **The lift later:** `git subtree split --prefix=mini-apps/fitness`.

### 6.2 What is copied from Cards.xtra (source commit `7fd1e52`, recorded in `docs/provenance.md`)

| Copy unchanged | Copy and change | Leave behind |
|---|---|---|
| `src/api/http/*` + tests; `src/api/client.ts`, `types.ts`, `schemas/validate.ts`; `payments.ts`, `earningsMapper.ts`, `ordersMapper.ts`, `missingCashback.ts`, `missingCashbackMapper.ts` | `src/config/env.ts` (remove the BankKaro block) | `src/api/bankkaro.ts`, `cardMapper.ts`, `cardBenefitsMapper.ts`, `cardRates.ts`, `eligibility.ts`, `useCards.ts`, `useCardBenefits.ts`, all `Card*`/`Eligib*` organisms, `StoreBestCards` |
| `src/auth/*` | `src/api/cashkaro.ts` (remove `getCardRateStores`, `cardTrackingUrl`, `CARD_RATE_CATEGORY`) | `src/query/useTrackedClickout.ts` (unused, opens unattributed links) |
| `src/lib/`: `clickOut.ts`, `openUrl.ts`, `money.ts`, `redact.ts`, `network.ts`, `phone.ts`, `mask.ts`, `haptics.ts`, `nameInitials.ts`, `useKeyboardInset.ts` | **`src/lib/useClickOut.tsx`**: keep the pending store through login (today `onLogin` sets `pending.current = null`, lines 98–99); per-store opener; log `opener`, `web_only` | `modules/cashback-guard` (Usage Access + foreground service: Play risk) |
| `src/query/`: `queryClient.ts`, `keys.ts`, `useProfile.ts`, `useEarnings.ts`, `useOrders.ts`, `useOrderDetail.ts`, `usePaymentInfo.ts`, `useMissingCashback.ts`, `useRefetchOnFocus.ts`, `mutations/` | `src/api/offersMapper.ts` + `src/query/useOffers.ts` (filter to our fitness store list) | Fake account flows `DeleteAccount*`, `EditContact*` (placeholders) |
| `src/analytics/analytics.ts`, `ga4Sink.ts`, `crashlyticsSink.ts`, `index.ts`, PII guard test | `src/analytics/events.ts` (new list, 6.6) | `HomeScreen`, `HomeHeader`, `HomeSkeleton`, `HeroVideo`, `FilterTransitionOverlay`, `OffersBrandAmazon`, `FoundationCheck`, `ReviewUs`/`WriteReview`, `ProfilePaymentHistory*`, `stories/` |
| `src/experiments/index.ts` (pattern) | `src/api/schemas/index.ts` (drop BankKaro, add catalogue schema) | Custom `notification_open` event (name reserved by Firebase) |
| Navigation helpers `FocusAwareStatusBar`, `SheetBackHandler`, `floatingNav` | `src/tokens/*`: **same names, new values**; drop card-only gradients | |
| Atoms (all but `DateSelection`, `MonthSelector` until missing cashback); molecules and organisms listed in `01-architect.md` §3 (`ScreenState`, `BottomSheet*`, `LoginSheet`, `EarnLoginSheet`, `OrderCard`, `Store*` minus `StoreBestCards`, ...) | `PrivacyPolicy` (new text, written or approved by CashKaro) | |
| Screens: `Splash`, `Onboarding`, `Login`, `Otp`, `NameInput`, `Earnings`, `Withdraw` + `withdraw/`, `OrdersList`, `OrdersDetail`, `Profile`, `GetHelp`; `MissingCashback*` (week 4, behind a flag) | `AccountSettings` (without fake rows; deletion row links out) | |

**Packages:** drop `rive-react-native`, `lottie-react-native`, `@lottiefiles/dotlottie-react`, `expo-video`, `react-native-confetti-cannon`, `expo-sensors`, `react-native-web`, `expo-image-picker` (unless missing cashback needs it). Add `@react-native-firebase/messaging`, `expo-web-browser` (Custom Tabs). `expo-notifications` only if needed for the notification channel; Claude checks on day 1.

### 6.3 Catalogue pipeline (no Firestore at MVP)
```
catalog/*.csv ──npm run catalog:check──► build/catalog.json
                                          ├─► src/catalog/snapshot.json  (bundled: the app works offline on first open)
                                          ├─► Remote Config parameter catalog_v1 (JSON string)
                                          │      npm run catalog:publish: plain-English diff, asks y/n,
                                          │      then `firebase deploy --only remoteconfig` under the founder's own login (2-step on)
                                          └─► web/ (₹/g index + "how to check [brand]" pages) → Firebase Hosting
```
On the phone: read `catalog_v1`, validate with the same zod schema, use it only if valid **and** newer than the bundled snapshot. A broken publish can never blank the app. Fetch at most hourly; apply on next open.

**Chair rulings here:** no service-account key at all (the founder's own login with 2-step verification; Remote Config keeps version history for rollback). The whole Remote Config template lives in git; the script refuses to overwrite console changes it hasn't pulled. One CashKaro engineer gets Owner access to both Firebase projects. **Verify on day 1:** a 100 KB parameter deploys and the phone reads it. If not, fall back to a static JSON on Firebase Hosting read through `client.ts`, with the bundled snapshot as the floor.

### 6.4 Firebase design (Spark, free plan; projects `<brand>-dev`, `<brand>-prod`)

| Product | Use at MVP |
|---|---|
| **Firestore** | **Not used at v1.0.** It's allowed by the founder's decision but not needed: a public read-only collection on the free plan is a quota anyone can drain (Skeptic A1/A2). Reserved v1.1 design if stored prices return and outgrow Remote Config: one read-only `prices/{productId}` collection, App Check enforced, writes only from the publish script |
| **Remote Config** | `catalog_v1`; `hidden_product_ids`, `hidden_store_keys`, `hidden_brand_ids` (FSSAI-notice kill switches); `show_cashback_estimate` (true); `feature_calculator`, `feature_verify`, `feature_sale_alerts` (true); `feature_missing_cashback_inapp` (false); `web_only_sheet` (`first_3_then_monthly`, A/B vs `every_time`); `login_prompt_timing` (`at_click_out`); `home_min_flat_rate_paise` (2500); `min_supported_version`; `announcement` (""). Safe defaults in code; read once per session |
| **Cloud Messaging** | Topics `sales_en`, `sales_hi`, `sale_<storeKey>`. Sent by hand from the console. No user list stored anywhere |
| **Analytics / Crashlytics** | Funnel and crashes; ad ID off, `AD_ID` permission blocked |
| **Hosting** | The web index and verify pages only (App Links later) |
| Cloud Functions, App Check, Performance | Not used |

### 6.5 Display rules enforced in code
- Every ₹/g figure renders through one component that appends "per label claim". There is no "best value" badge component.
- The ₹/g list sorts by product name by default; ₹/g is a one-tap sort.
- Cashback is always a separate line through one `CashbackEstimate` component ("+ about ₹294 back, est."), never subtracted from a price, and only when today's API response has the matching rate row.
- No screen says "best cashback". The strongest phrase is "highest live rate", next to a rate row.
- Store logos only from the CashKaro API; brand names as text only.
- A string lint test fails the build on banned claim words.

### 6.6 Analytics events (GA4 naming, no personal data: no phone, name, email, UPI id, exact balance or free text)
Kept from Cards.xtra: `app_open`, `screen_view`, `otp_requested`, `otp_resend`, `otp_submitted`, `otp_failed`, `login`, `sign_up`, `logout`, `onboarding_guest_start`, `login_prompt_tap`, `click_out`, `clickout_blocked`, `api_error`, `search`, `search_no_results`, `withdraw_*`, `missing_cashback_*`, `order_select`, `share`, `select_content`.

| New event | Params | Answers |
|---|---|---|
| `click_out` (extended) | `store_key`, `opener` (`custom_tab`/`system`), `web_only` (`true`/`false`/`unknown`), `surface` | Does the per-store rule work? (compare with claims) |
| `login_resume_continue` | `store_key` | Is the login-leak fix converting? |
| `store_view` | `store_key`, `has_live_rate`, `has_rate_rows` | API health per store |
| `where_to_buy_view` | `brand_id`, `stores_shown`, `stores_with_rate_row` | Hero feature use and data coverage |
| `ppg_calc_use` | `item_id`, `item_category` | Calculator use |
| `filter_apply` | `filter` | Do filters matter (Ishita)? |
| `verify_guide_view` / `verify_official_open` | `brand_id` | Does "Check your tub" help? |
| `web_only_sheet_shown` / `web_only_sheet_ack` | `store_key`, `variant` | Is the warning read? |
| `sale_alert_subscribe` / `_unsubscribe` | `store_key`, `lang` | Retention hook uptake |
| `notif_permission_result` | `granted`, `surface` | Prompt drop-off |
| `push_tap` | `push_type`, `store_key` | Push → click-out |
| `tracked_order_seen` | `store_key`, `days_since_click` | Interim north-star proxy (see 9) |
| `withdraw_threshold_view` | `progress_bucket` (0-25 … 100+ %) | The ₹250 problem, without the amount |
| `catalog_load` | `version`, `source` (`bundled`/`remote`) | Is the catalogue fresh on phones? |

Install source: Play links carry `utm_source` / `utm_campaign` (creator or share code, never a name). Firebase reads the Play campaign at install (**Verify** on a test install); `expo-application` gives the raw referrer.

### 6.7 Testing
| Layer | What | When |
|---|---|---|
| Pure logic (Jest) | ₹/g in paise; cashback estimate (incl. Nutrabay "0% on other brands" → no estimate); per-store opener choice; warning-sheet counter; login resume; money formatting | Every push |
| Catalogue | zod + sense rules (protein ≤ serving, https URLs, no future dates, type allowlist, banned words, source on every sale, mix warning) | CI + before each publish |
| API contracts | Recorded production responses from the probe as fixtures; mapper tests; contract warnings to Crashlytics, never to users | Every push |
| Copied infrastructure | Cards.xtra's existing tests come with the code | Every push |
| Rule checks | No imports outside the folder; no hex or numeric font sizes outside `src/tokens`; PII-named event params; **Android permission allowlist** on the merged manifest | Every push |
| Device (founder, ~30 min per build) | `docs/device-checklist.md`: 360 dp at 130% font on 3 phones (a ₹7–9k Redmi/Realme, a Samsung Galaxy A, the founder's); guest → login → continue → click-out; opener matrix; notifications on and off; airplane mode; DebugView events | Every preview APK |
| Money | One real logged-in click per store and opener shows in exit clicks the same day; one small real order shows as pending before the loud launch | After Tier A; before loud launch |
| Human review | A CashKaro engineer reviews `useClickOut`, `clickOut.ts`, `openUrl.ts`, `src/auth/*`, `http/tokenManager.ts` against `7fd1e52` | Before Play submission |

---

## 7. Android specifics

| Topic | Decision |
|---|---|
| **Package id** | `com.cashkaro.<brandname>` (e.g. `com.cashkaro.gainkaro`), or whatever prefix CashKaro's existing Play apps use (check in the Play Console). **Permanent from the first Play upload**, so fixed by Fri 11 Dec; until then testers get EAS APK links |
| **Play account** | CashKaro's organisation account, with written OK from its owner and legal (a policy strike could touch the account holding CashKaro's main app). Paperwork for a separate organisation account starts the same week as a fallback (D-U-N-S can take weeks; **Verify** whether the 12-tester/14-day closed test applies) |
| **Signing** | Play App Signing; EAS-managed upload key, backup in CashKaro's password manager; separate internal key for preview APKs; record both SHA-256 fingerprints |
| **EAS** | New EAS project under owner `cashkaro`, own slug (never share Cards.xtra's: OTA updates would cross). Profiles: `development`, `preview` (arm64 APK), `production` (AAB). `runtimeVersion: fingerprint` |
| **Firebase** | New projects `<brand>-dev` and `<brand>-prod` on Spark. Native modules: `app`, `analytics`, `crashlytics`, `remote-config`, `messaging` only. `google-services.json` gitignored; EAS file env var |
| **Click-out opener** | Web-only (API `false` or `stores.csv` `no`) → Chrome Custom Tab + warning. App orders track (API `true` **and** `stores.csv` agree) → `Linking.openURL`, note "App orders count here". Unknown or conflicting → Custom Tab + warning |
| **Day-2 routing test** | 3 phones × 6 stores (MuscleBlaze, HealthKart, Nutrabay, Decathlon, Amazon, Flipkart) × 2 openers × 3 states (no apps / store app / store app + CashKaro app). Record where the user lands. If a Custom Tab still hands web-only stores to their app, the sheet becomes a full screen with "Open in Chrome" only. If the CashKaro app grabs Amazon links, Amazon moves to the Custom Tab. Results in `docs/decision.md` before any store screen is designed |
| **Deep links** | v1.0: a custom scheme for notification taps only, plus Play install-referrer tagging. No App Links, no share pages (Firebase Dynamic Links is shut down). v1.1: App Links on Firebase Hosting with **both** fingerprints in `assetlinks.json`, paths `/s/<store>`, `/b/<brand>`, `/tool/ppg`; the web fallback has no Shop button |
| **Notifications** | Channel `sales` only at launch. Ask for permission only when the user taps "Tell me when [store]'s sale starts", after our one-line explanation. If declined: "Alerts are off. Turn on in Settings". Caps: at most 2 pushes a week across all topics, at most 1 a day, nothing 10 pm–8 am IST, no price figures, no same-day duplicate of a CashKaro CRM push |
| **Size budget** | Play download ≤ 20 MB (ceiling 25); installed ≤ 55 MB; all local art + fonts ≤ 2 MB; JS bundle ≤ 3 MB. AAB, R8 + resource shrinking, WebP under 100 KB each, no video/Rive/Lottie, max 3 font weights, no dev client in production. Every build logged in `docs/size-log.md`; investigate any +1 MB |
| **Performance** | Reference phone: ₹7–9k, 3–4 GB RAM, Android 13–14 (buy one). Cold start ≤ 2.5 s typical; ≤ 150 MB memory; FlashList for lists; cached data shown first with "Last updated" |
| **Permissions** | `INTERNET`, `POST_NOTIFICATIONS` (and only what messaging needs). `AD_ID` blocked. No Usage Access, foreground service, location, contacts or media. CI allowlist fails the build on anything new |
| **Release** | EAS APKs (week 0) → Play internal testing (by 18 Dec) → closed testing (submit by 22 Dec; runs to ~8 Jan) → production submission ~Tue 5 Jan → quiet launch at 100% ~Mon 11 Jan (halt on crash-free < 99.5%, ANR > 0.47%, or a claims spike) → loud launch at a sale. OTA (EAS Update) only for JS fixes; never for permissions, native libraries or click-out routing |

### Play policy checklist (before every production submission; CashKaro's Play account owner signs it)
- [ ] Account deletion: in-app row + web link to CashKaro's **real** deletion page (no fake screen)
- [ ] Data safety form matches reality: phone, name/email (new signups), CK user id, UPI id (withdraw only), app interactions, crash logs, Firebase installation id + FCM token. No ad ID, location, contacts, photos, health data
- [ ] Privacy policy URL, written or approved by CashKaro (names CashKaro as data owner; DPDP **Verify**)
- [ ] Category **Shopping**; health-features declaration: none; financial-features declaration answered as CashKaro's main app answers it
- [ ] Content rating done; target audience 18+; ads: none
- [ ] No health claims anywhere (app, listing, screenshots, push templates)
- [ ] Catalogue excludes Play-restricted supplements (pre-workouts in v1, fat burners, "test boosters", SARMs, DMAA/DMHA) (**Verify** current policy text)
- [ ] Screenshots show only shipped features, each captioned "Rates on [date]; they change"; no cashback rates in screenshots
- [ ] No incentive for reviews; in-app review prompt only after an order shows as tracked or after a withdrawal
- [ ] Store/brand names only as factual "shop at" text; "₹2,000 Cr+ paid" only with CashKaro's written sign-off
- [ ] Target API level and 16 KB page alignment confirmed in the build output (**Verify**)
- [ ] Permission allowlist green; size logged
- [ ] Legal reviewed the 4 items: share text/card, cashback display, push templates, Play listing

---

## 8. Go-to-market (zero paid budget)

### Message
- **Lead:** "Which store actually pays cashback on your brand." Honest (0% shown as 0%), the panel's top pull, and nobody else shows it.
- **Support:** "₹ per gram on the label" and "how to check your tub with the brand's own check".
- In marketing we never single out a store for paying 0%; in the app it's a fact. Marketing says "not every store pays cashback on every brand."
- **Language:** English UI and listing at launch. Hindi from day 1 for channel posts, share text, creator scripts and `sales_hi` pushes.

### Pre-launch (Mon 30 Nov – Sun 10 Jan), runs whatever the API gate says
| When | What | Owner | Founder hours |
|---|---|---|---|
| Week of 30 Nov | Start Telegram channel + WhatsApp Channel ("Supplement deals by [Name], powered by CashKaro"); 1 post a day from live CashKaro offers, links to CashKaro's public store pages; claim social handles once the name is fixed | Founder (Ask CK social to share posting) | ~2 h/week |
| 30 Nov – 11 Dec | 10–15 user calls (panel's 6 questions + GTM's 3 + Android's 2) | Founder | 4–6 total |
| By Mon 14 Dec | Web ₹/g index v1 on Firebase Hosting: 30 products in the agreed mix, "per label claim", cashback on a separate line, every price with date and time | Claude builds; founder checks prices monthly | ~1 h/week |
| By 18 Dec | 5 "how to check original [brand]" pages (ON, MuscleBlaze, HealthKart's range, MuscleTech, one budget brand) | Claude drafts from brand pages; founder approves | ~1 h once |
| **Mon 21 Dec** | **Demand-test read-out:** pass = **300 clicks** from the index to CashKaro store pages (primary) and 1,000 channel members (secondary) | Founder | — |
| 26 Dec – 8 Jan | Closed test: CashKaro staff, 15 pilot trainers, top channel members (150–300 people, estimate) | Founder | — |

Dropped from pre-launch: 80-creator shortlist, 20-asset content bank, Hindi Play listing, pre-launch Reddit work.

### Launch: quiet first, loud at a sale
1. **Quiet launch (~Mon 11 Jan):** public on Play, no promotion; channel members and testers only.
2. **Loud launch** (one CashKaro push + email, the 15-trainer posts within 72 hours, the Reddit table post) only when **all three** hold:
   - at least 30 real orders from the quiet launch show as pending under the right store;
   - missing-cashback claims ≤ 8 per 100 tracked orders, and the device tests passed;
   - an announced sale is 2–4 days away (Republic Day sale: 2025 started 13 Jan, 2026 started 16 Jan; 2027 not announced).
   If these aren't met in January, the loud launch moves to the next announced sale (a brand-site sale or March). The loud launch happens once; don't waste it.

### Days 1–90 after the loud launch
- **Month 1:** sale-day posts and pushes (no price figures); Friday channel deal post; weekly 30-minute Monday review (installs by channel, funnel, tracked orders, claims, rating, top 3 complaints, one keep/stop decision).
- **Month 2:** "pink tax" series for Ishita (numbers only, no brand named as bad); store rate boosts via CashKaro partnerships, shown only as API rates with an end date; Myprotein onboarding Ask (0% today, Kabir buys there).
- **Month 3:** first confirmations land → opt-in "I got ₹X back" card and first-withdrawal push; summer *sale* content (prices and labels, no body talk); day-90 review against the kill rule.

### Channel plan (installs over 90 days; all estimates)
| Channel | What we do | Condition | Estimate |
|---|---|---|---|
| **CashKaro base** (push/email) | Fitness segment (users with fitness store clicks/orders in 12 months; maybe 300K–800K people, assumption): 1 push + 1 email at the loud launch, 1 push before the next sale | **Sponsor + 10% holdout + shared calendar so nobody gets a same-day duplicate.** No holdout, no push | 2,500–5,000 |
| CashKaro store-page banners | **Not used** (adds an install step at the moment of a tracked order) | — | 0 |
| **CashKaro SEO/blog** | Host the monthly ₹/g index (one URL updated in place) and the verify pages | Ask by 18 Dec; else Firebase Hosting | 1,500–4,000 (most payoff after day 90) |
| **CashKaro social** | Share channel posts and the index monthly | Ask | Included above |
| **Owned Telegram/WhatsApp channels** | Daily post; Hindi versions | Starts now | 1,500–3,000 |
| **EarnKaro trainers** | 15-trainer pilot (≥ 5 women, Hindi and English): tagged Play link, guide pages, an honest one-page sheet (EarnKaro link pays him ~₹126 on a ₹4,200 tub; through us the client gets ~₹294 back). Measured on clients with a **confirmed** order | EarnKaro sign-off; founder recruits 10 directly if EarnKaro can't. Scales only with creator credit or a bounty (decision 7) | 300–600 |
| **Reddit** (r/IndianFitness etc.) | The dated index table, affiliation in line 1, at most monthly, only with new data; follow each sub's rules | — | small, high quality |
| **Share loop** | Text share; image card if shipped | — | +5–15% on top |
| **Play ASO** | Title `[Name]: Supplement Deals & Cashback`; short description "Protein ₹/g, which store pays cashback on your brand, and how to check your tub" | Legal check on naming stores | organic, small |
| **Total** | | | **7,000–14,000 installs; 700–1,400 users with a tracked order** |

**Experiments (max 4 in 90 days):** first-screen lead message; login timing; warning sheet first-3 vs every time (judged on claims); share with vs without the cashback line.

---

## 9. KPIs

**North star: Monthly Tracked Buyers (MTB):** unique signed-in users with at least one fitness order tracked by CashKaro (pending or later) from one of our click-outs in the last 30 days. Always reported as **new-to-CashKaro** and **existing CashKaro** users.
**CashKaro's judging metric:** incremental fitness orders, pushed segment vs the 10% holdout.
**Until CashKaro can count by source:** the on-phone proxy `tracked_order_seen` (a new pending order at a store the user clicked out to from our app in the previous 7 days). Its weakness goes in every report: the order may have come through the CashKaro app, and users who never open Earnings aren't counted.

Day 0 = loud launch. All targets are **estimates** with no baseline; revisit after the user calls and once CashKaro sizes the segment.

| Metric | Day 30 | Day 90 |
|---|---|---|
| Installs | 2,500–5,000 | 7,000–14,000 |
| **Monthly Tracked Buyers** | ≥ 200 | **≥ 450** (range 300–600; stretch 800) |
| New-to-CashKaro share of signups | ≥ 25% | ≥ 30% |
| Attributed click-out rate (attributed ÷ all click-outs) | ≥ 85% | ≥ 85% |
| Click-to-tracked-order conversion (30-day window) | ≥ 6% | ≥ 8% |
| Repeat tracked buyers (2nd tracked order within 60 days) | — (too early) | ≥ 20% of month-1 buyers |
| Tracked orders where the app was opened in the 7 days before | measure | ≥ 60% (habit check) |
| Users with confirmed cashback / completed withdrawals | ~0 (45–60 day lag) | ≥ 250 / ≥ 75 |
| Sale-alert opt-in (signed-in users) | ≥ 15% | ≥ 25% |
| Holdout | set up and running | measurable lift in fitness orders |

**Guardrails (alarm, don't optimise):** missing-cashback claims ≤ 8 per 100 tracked orders, split by opener; crash-free users ≥ 99.5% and ANR < 0.47%; Play rating ≥ 4.2 (assumption); **any** price or rate on screen that isn't from the API or a dated curated source = incident (target 0); any banned claim word shipped = incident.

I (the chair) lowered GTM's day-90 MTB estimate of 600–1,200: with 700–1,400 cumulative tracked buyers in 90 days, a 30-day count above ~600 isn't consistent.

**Kill rule (day 90):** stop the standalone app if **(MTB < 300 and click-to-order < 3%) or the holdout shows no extra fitness orders**; fold Where to buy, the calculator and the guides into the CashKaro app as a fitness hub. Separately, if the holdout shows no lift **and** new-to-CashKaro < 20%, stop CashKaro CRM pushes to this app whatever MTB says.

---

## 10. Build plan (4 weeks, counted from API proof)

### Gates

| Gate | Pass condition | Needed to |
|---|---|---|
| **G0 Sponsor** | A named CashKaro leader agrees in writing: the judging metric (holdout), CRM slots, the kill rule | **Start UI** |
| **G1 Tier A data** | On production: fitness stores with live rates for ≥ 5 of 7 gate stores (MuscleBlaze, HealthKart, Nutrabay, Hyugalife, Decathlon, Amazon, Flipkart), incl. MuscleBlaze and one marketplace (via #14, `ck-white-labels`, or per-store fetch); **and** a tester's logged-in click shows in `exitclickdates` the same day | **Start UI** |
| G1 Tier B | Store page #16 works for those stores (rate rows, app-tracking flag, confirmation days, coupons) | Full MUST scope; otherwise launch Tier A with honest "see store" rows |
| **G2 Own key or source tag** | CashKaro can count this app's clicks, signups and orders apart from Cards.xtra | **Play submission** |
| **G3 User calls** | 10 calls done; name and tagline tested with ≥ 4 women and ≥ 4 men | Screen lock (end of build week 1) |
| **G4 Play path** | Account agreed in writing, admin named, real deletion URL | **Play submission** |

Chair ruling: G0 and G1 Tier A gate the start; G2 and G4 gate submission. A key and a Play path are config and paperwork that can land during the build; data and a sponsor can't be worked around.

**Read-out Fri 4 Dec.** If G0 or G1 Tier A fails, no UI work; the content and channel work (section 8) continues as the demand test. If proof arrives after ~7 Dec, every date below moves one-for-one; if after ~18 Dec, January is lost and the loud launch targets March.

### Week 0 (30 Nov – 4 Dec): proof and setup, no screens
- **Claude:** commit 1 (root `tsconfig` exclude); `tools/probe-api.ts` incl. `ck-white-labels`, saved fixtures; scaffold + copied infrastructure + login on production; catalogue CSV schema, `catalog:check`, `pricing.ts` with tests; Remote Config 100 KB test; day-2 routing-test screen in the dev build; web index generator.
- **Founder:** one email with the CashKaro asks (section 12), one owner per row; Firebase dev project; start the channel; 30 products of label facts (~1 h) in the agreed mix; 10 verify guides (~1.5 h); start user calls; **day-2 routing test** (~40 min per phone).
- **Demo:** the app runs on the founder's phone and logs in on production; CI green; the probe report and routing-test results are written in `docs/decision.md`; a draft web index renders.

### Week 1 (from proof, e.g. 7–11 Dec): store and click-out
- Brand tokens and logo (founder supplies), store directory, store page (Tier A or B), click-out with per-store opener, warning sheet counter, login resume.
- Founder: brand name + package id fixed (Fri 11 Dec); Play app created; Firebase prod project.
- **Demo:** a tester's click-out from a store page appears in their CashKaro exit clicks, with the right opener, on 3 phones.

### Week 2 (14–18 Dec): the hero and the tools
- Where to buy [brand]; ₹/g calculator with filters; Check your tub; text share with tagged Play link; first Play internal-testing build (Fri 18 Dec).
- **Demo:** Kabir's question ("which store pays cashback on ON, and what's the ₹/g?") is answered with live per-brand rates and a ₹/g marked "per label claim"; build on the internal track.

### Week 3 (21–24 Dec, short): money and alerts
- Earnings with ₹250 bar and "expected by", orders, order detail, withdraw (copied); sale-alert topics (`sales_en`/`sales_hi`/`sale_<store>`), permission prompt; Remote Config flags; full analytics incl. `tracked_order_seen`; closed-testing build submitted by Tue 22 Dec.
- **Demo:** a console-sent sale push reaches a subscribed phone and opens the store page; Earnings shows a real account's balance and pending orders (no live withdrawal needed).

### Week 4 (28 Dec – 4 Jan, short): shippable
- Missing cashback copied behind `feature_missing_cashback_inapp` (off); deletion row; privacy text from CashKaro; data safety; Crashlytics; permission allowlist CI; size log; CashKaro engineer code review; production AAB. Image share card only if everything else is green.
- Founder: full device checklist at 360 dp / 130% on 3 phones; Play listing (English, shipped features only); legal review of the 4 items.
- **Demo:** production AAB passes the checklist and is ready to submit ~Tue 5 Jan; `decision.md` holds the month's decisions.

**Cut order if late:** (1) image share card, (2) in-app missing cashback (the claim row stays and links to CashKaro), (3) sale-alert pushes (keep the announced-sale list in the app), (4) text share.
**Never cut:** login with resume; attributed click-out with per-store opener and warning; store page (rate rows or honest "see store"); Where to buy; ₹/g calculator; Check your tub; earnings and withdraw; the claim row; the deletion row; kill switches.

---

## 11. Risks and mitigations

Owners: **Founder**, **Claude**, or **CK team** (named per row via the sponsor). BankKaro owns none: it isn't used by this app.

| # | Risk | Severity | Mitigation | Owner |
|---|---|---|---|---|
| 1 | No fitness stores, store page 400, no tracking host on production (open since 9 Nov) | Blocker | Gate G1; clock starts at proof; probe `ck-white-labels` day 1; demand test runs meanwhile | CK team (API); founder chases |
| 2 | No CashKaro sponsor → no CRM, SEO, EarnKaro, legal help | Blocker | Gate G0; one sponsor owns all asks; content-first start | Founder |
| 3 | Store app (or CashKaro app) hijacks the tracked link → no cashback → 1-star reviews | Major | Day-2 routing test; per-store opener; warning on first 3 web-only click-outs; claims per 100 orders split by opener as the alarm; loud launch waits for proof | Claude (build), founder (test) |
| 4 | Headline rates mislead (Nutrabay "up to 9%" is 0% on ON; Amazon 2.5% only in some categories; Decathlon ₹4) | Major | Estimate only with a rate row; multi-brand stores say "rates vary by brand"; ₹25 home-card floor | Claude |
| 5 | Rate-row links break silently; API flags contradict store terms | Major | `catalog:check` + nightly probe check every referenced row; cautious value wins; pre-launch audit of top 8 stores logged in `decision.md`; Ask CK if row ids are stable | Claude; CK team |
| 6 | ₹/g rewards labels that overstate protein | Major | "per label claim" on every figure; no ranking language; name sort default; legal review | Claude; CK legal |
| 7 | Netted "price after cashback" misleads (returns, delay, exclusions, Amazon rewards) | Major | Two-line display in one component; share and index follow the same rule | Claude |
| 8 | Stale prices go public | Major | No stored prices in the app; web index dated and timed; no price figures in pushes | Founder |
| 9 | Health claims / ASCI / CCPA / dark patterns | Major | Banned-word lint; written creator brief (#ad first, no claims, "what I buy" not advice); no countdowns; legal reviews 4 items | Founder; CK legal |
| 10 | Play policy strike touches CashKaro's main account; no deletion path | Blocker (G4) | Written OK from the account owner; tiny permission surface + CI allowlist; policy checklist; real deletion URL; fallback org account paperwork | CK team; founder |
| 11 | Play-restricted supplements in the catalogue | Major | Type allowlist in `catalog:check`; no pre-workouts in v1 | Claude |
| 12 | Founder overload (35–50 h/week in the first drafts) | Major | Scope cuts; GTM 4–5 h/week; Cards.xtra on bug fixes only (decision 2); no in-app prices | Founder |
| 13 | Build runs through Christmas; CK teams on leave | Major | Mid-January quiet launch; loud launch tied to a sale; dates move one-for-one with proof | Founder |
| 14 | Cannibalisation: users moved from CashKaro, not new | Major | Holdout as a condition for any push; new-to-CK split; CRM kill line | CK team (CRM); founder |
| 15 | Trainer loop doesn't pay (~₹126 EarnKaro vs ~₹29 referral) | Major | 15-person pilot, honest maths, no stack page; scale only with creator credit or a funded bounty | Founder; CK team (EarnKaro) |
| 16 | No lock-in; monthly cadence; first payout at day 60–90 | Major | Judge on repeat tracked buyers and "opened before a tracked order"; "expected by" dates; ₹250 bar; receipt card in month 3 | Claude; founder |
| 17 | One shared API key: a leak or rotation kills both apps; no source tag | Major | Separate key or source tag (G2) | CK team |
| 18 | Signup/referral fraud via placeholder device data | Major | No `referral_user` until CK confirms rules; payouts only after a confirmed order; Ask CK about Play Integrity on OTP (v1.1) | CK team |
| 19 | Firebase quota abuse / laptop key | Resolved by design | No Firestore, no service-account key; founder login with 2-step; second CK Owner | Claude; founder |
| 20 | Remote Config can't hold the catalogue | Minor | Day-1 100 KB test; fallback static JSON on Hosting + bundled snapshot | Claude |
| 21 | Copied code drifts from Cards.xtra | Minor (certain) | `provenance.md`; monthly diff of `http/` and click-out files; Cards.xtra should get the login-resume fix separately and delete `useTrackedClickout` | Claude |
| 22 | All code written by Claude, unreviewed | Major | CI checks; CashKaro engineer reviews money and auth code before submission | Claude; CK team |
| 23 | Device-specific breakage (Xiaomi/Vivo/Samsung Internet) | Minor | 3 phones, Play pre-launch report, Firebase Test Lab (Verify Spark quota) | Founder |

---

## 12. Dependencies on the CashKaro team

One sponsor owns this list. Asked in one email in week 0, one named owner per row.

| # | Ask | Team | Needed by | If no |
|---|---|---|---|---|
| **To start** | | | | |
| 1 | Named sponsor; judging metric (incremental fitness orders vs 10% holdout); kill rule; in writing | Leadership | Fri 4 Dec | No UI; content + channel only; no CRM push ever |
| 2 | Fitness stores mapped to the mini-app key with live rates on production (a `fitness` category, `ck-white-labels`, or per-store fetch) | Mini-app API | Fri 4 Dec | No UI (Tier A fails) |
| 3 | Production tracking host / working `cashback_url`; which domains the tracker redirect passes through | Mini-app API | Fri 4 Dec | No attributed links: no app |
| **To launch** | | | | |
| 4 | Store page #16 working on production for the gate stores | Mini-app API | Before Play submission | Launch at Tier A ("see store" for multi-brand stores) |
| 5 | Separate API key or source tag for this app | Mini-app API | Before Play submission | No submission (G2) |
| 6 | Play Console: which account, admin seat, written OK from owner + legal; CashKaro's package-id prefix | Tech + legal | Fri 11 Dec | Fallback org account; launch likely slips to March |
| 7 | Real account-deletion web page URL | Product / legal | Fri 11 Dec | No submission |
| 8 | "Karo" name sign-off | Brand | Fri 11 Dec | Scoop.xtra |
| 9 | Legal review: share text/card, cashback display, push templates, Play listing; privacy policy; FSSAI one-line opinion; "₹2,000 Cr" claim; naming stores in the listing | Legal | Before Play submission | Delay submission; leave claim and store names out |
| 10 | Engineer to review click-out and auth code; second Owner on both Firebase projects | Engineering | Wk 4 | No submission without the review |
| 11 | Rate-row id stability; is Amazon "rewards" withdrawable to UPI; coupon + cashback rule per store | API / partnerships | Wk 2 | Hide estimates on unstable rows; describe Amazon cautiously; no coupon line |
| **To grow** | | | | |
| 12 | CRM: fitness segment, 1 push + 1 email at loud launch, 1 pre-sale push, 10% holdout, shared calendar (no same-day duplicates), exclusion of our logged-in users if the source tag allows | CRM | 2 weeks before the loud launch | Channel, blog and trainers only; halve install estimate |
| 13 | Host the ₹/g index and verify pages on the CashKaro blog, updated in place monthly | SEO | Fri 18 Dec | Firebase Hosting (slower to rank) |
| 14 | EarnKaro sign-off and 15 pilot trainers; can a creator code on install earn on in-app orders? | EarnKaro | Fri 18 Dec | Founder recruits 10; trainers stay a pilot |
| 15 | Social: share channel posts and the monthly index | Social | Ongoing | Owned channels only |
| 16 | Month 2: rate boosts (MuscleBlaze, Nutrabay third-party brands, Hyugalife, HealthKart closer to competitors), Myprotein onboarding, all as API rates with end dates | Partnerships | Month 2 | Lead with tools |
| **Later** | | | | |
| 17 | `referral_user` value, payout only after confirmed first order, fraud checks on mini-app signups; Play Integrity on OTP | API | v1.1 | No invite row |
| 18 | Cashback-confirmed pushes to our Firebase project; product price feeds from affiliate networks | API / data | v1.1 | Status shown on open; no price alerts |

---

## 13. Open decisions for the founder

1. **Commit to the gate: the 4-week clock starts at API proof (G0 + Tier A), not on 30 Nov?**
   **Recommendation: yes.** Screens built against unseen production responses are the work most likely to be redone. If proof lands after ~18 Dec, accept a March loud launch rather than a rushed January.

2. **What pauses on Cards.xtra for the next ~6 weeks?**
   **Recommendation:** Cards.xtra gets blocker bug fixes and the shared CashKaro asks only (both apps need the same API fixes). Write it in Cards.xtra's `docs/decision.md`.

3. **Brand name and package id, fixed by Fri 11 Dec.**
   **Recommendation:** GainKaro (`com.cashkaro.gainkaro` or CashKaro's prefix), unless at least half the women in the calls reject it, then Scoop.xtra. Get the "Karo" sign-off and an IP India search in parallel.

4. **Whose Play account?**
   **Recommendation:** CashKaro's organisation account with written OK from its owner and legal by 4 Dec, **and** start the paperwork for a separate organisation account the same day so a "no" doesn't cost weeks. (Android preferred no fallback; the chair sides with Architect and GTM because D-U-N-S verification can take weeks and costs only paperwork.)

5. **Stored prices inside the app at launch?**
   **Recommendation: no.** Launch with the bring-your-own-price calculator; publish dated prices in the monthly web index. Turn on the in-app board in v1.1 only after a named person other than you has kept the routine on time for 4 straight weeks.

6. **Start the public channel and web index now, before the API gate?**
   **Recommendation: yes.** About 4–5 hours a week, no API work. It is the demand test (pass mark: 300 index clicks by 21 Dec), the waitlist, and the test of whether the price routine is sustainable.

7. **One exception to "no paid budget": a CashKaro-funded, capped trainer bounty?**
   **Recommendation: ask for it as a pilot tied to the holdout metric** (example only: ₹50 per new-to-CashKaro user whose first order confirms, capped at ₹30,000 for 90 days; CashKaro finance sets real numbers). Without it, trainers stay a 15-person pilot and are not a growth channel.

8. **Loud launch: wait for a sale and proven tracking, or go loud on the first ready date?**
   **Recommendation: wait.** Quiet launch the moment Play approves; loud launch only with 30 pending orders, claims ≤ 8/100 and an announced sale 2–4 days out. It can only happen once, and launching loud before tracking is proven invites the "cashback not received" reviews that sink cashback apps.
