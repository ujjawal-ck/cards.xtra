# 01 — Android: build, ship, and keep it light

Role: Senior Android Developer. Written 27 Nov 2026.
Read with: `00-research-and-personas.md` (personas Aarav, Kabir, Neha, Ishita, Vikram, Sameer).

Labels used: **Fact** (checked in this repo or a known platform rule), **Assumption** (my best guess, to verify), **Check** (a test or question to settle in week 1).

---

## 1. My positions (the short version)

1. **Publish from CashKaro's organisation Play Console account, not a new personal one.** New personal accounts must run a closed test with at least 12 testers for 14 days before they can go to production. That alone breaks a 4-week MVP. An organisation account also makes "powered by CashKaro" clearly legitimate, which protects us from Play's impersonation policy.
2. **The biggest Android risk is losing cashback to brand apps, not crashes.** MuscleBlaze, HealthKart, Nutrabay and Decathlon pay only on website orders. If Kabir has the MuscleBlaze app installed, Android can hand the store link to that app and the order earns nothing. We open every click-out in a Chrome Custom Tab, show a "order on the website, not the app" note for web-only stores, and test this on real phones in week 1.
3. **Target a Play download of 20 MB or less, not 97 MB.** Cards.xtra is heavy because of 24 MB of images and animations, plus the Rive, two Lottie and video libraries. The fitness app ships with under 2 MB of local art, no video, no Rive, and reads our curated data from Firestore over plain HTTPS instead of the native Firestore SDK.
4. **Do not ship the cashback-guard module (partner-app reminder) in the MVP.** It needs Usage Access and a foreground service, both of which Play reviews closely, it has never passed Play review (Cards.xtra has not shipped to Play yet), and it drains battery on the cheap phones Aarav uses. Revisit it after launch as a "you opened the MuscleBlaze app, order on the website instead" nudge, if missing-cashback claims show app orders are a real leak.
5. **Alerts without a user database.** Price-drop alerts use Firebase Cloud Messaging *topics* (the phone subscribes to `price_<productId>`), and restock and sale reminders are scheduled on the phone. We store no list of who wants what, so there is no personal data to protect, and nothing extra for the Data safety form.
6. **Ask for notification permission at the moment it is useful, never at launch.** On Android 13+ the user gets the system prompt about twice before Android stops showing it. We spend it when Kabir taps "Alert me when this drops", not on the splash screen.
7. **Release like a bank app, even though it's small.** Internal testing track from week 1, production staged rollout (5% → 20% → 50% → 100%), and over-the-air JavaScript fixes through EAS Update with their own staged rollout. Nothing that touches click-out attribution goes out over the air without the same device test as a full release.

---

## 2. App identity: package id and signing

### Package id

- **Fact:** Cards.xtra is `com.cardsextra.miniapp` (`app.json`), EAS owner `cashkaro`.
- The package id is permanent: it can never change once the app is on Play. So we pick it only after the brand name is final.
- Recommendation: `com.cashkaro.<brandname>` (for example `com.cashkaro.fitkart` if the brand were "FitKart"; the real name comes from the brand work). The `com.cashkaro.` prefix shows Play reviewers and users the developer and the brand belong together.
- Same id for iOS bundle later (`com.cashkaro.<brandname>`), even though iOS isn't in scope.
- Separate EAS project (new `projectId`, own `slug`), same `owner: cashkaro`. Never reuse Cards.xtra's EAS project: OTA updates would cross between the two apps.

### Signing

- **Fact:** Cards.xtra release APKs for testers are signed with the debug key (decision D5). We don't repeat that.
- Use **Play App Signing** (required for app bundles): Google holds the final signing key; we hold an *upload key*.
- Let EAS generate and store the upload key (`eas credentials`). Download a backup of the keystore once and put it in CashKaro's password manager. Losing it means a Play support ticket to reset, which takes days.
- Tester builds (preview APKs) are signed with a separate internal key, so there's never a "you must uninstall first" mess.
- Record both SHA-256 fingerprints (upload key and Play app-signing key). Firebase and App Links both need them (sections 3 and 4).

---

## 3. Firebase: a second app, a separate project

**Recommendation: one new Firebase project for the fitness app (`<brand>-prod`), plus a `<brand>-dev` project for testing.** Not a second app inside a Cards.xtra project.

Why:
- **Fact:** Cards.xtra's `google-services.json` is still a placeholder project (decision log, "Open decisions"). There's nothing real to share yet.
- Remote Config, Analytics audiences, Firestore rules and FCM topics stay separate, so a kill switch in one app can never hit the other.
- When we lift `mini-apps/fitness/` into its own repo, the Firebase project moves with it untouched.
- Downside: no single Analytics view across both apps. If CashKaro wants that, turn on BigQuery export for both projects later.

What we use, and how:

| Firebase product | Used for | Notes |
|---|---|---|
| Analytics | Funnel events (no personal data) | Ad ID collection off; `AD_ID` permission blocked like Cards.xtra. |
| Crashlytics | Crashes and non-fatal errors | Already used in Cards.xtra. |
| Remote Config | Kill switches (hide a product, hide a store, turn off a tool), sale calendar, copy tweaks | Research doc needs a quick "hide this product" switch for FSSAI-notice risk. This is it. |
| Firestore | Curated data: product list for price-per-gram (~30 products at start), authorised sellers, brand verification links, web-only store flags | **Read over HTTPS (Firestore REST API) through our `client.ts`, not the native Firestore SDK.** The data is public and read-only; the native SDK adds several MB and a second network stack. The founder edits rows in the Firebase console. |
| Cloud Messaging (FCM) | Price-drop and sale pushes via topics | Needs `@react-native-firebase/messaging`. |
| Cloud Functions | Sends a topic push when the founder lowers a price in Firestore; enforces frequency caps | **Requires the Blaze (pay-as-you-go) plan.** Expected cost at MVP volumes: near zero (Assumption), but someone at CashKaro has to attach billing. |
| Hosting | `assetlinks.json` for App Links, and the share-page web fallback | Stays inside "Firebase only". |

Firestore security rules: clients can only read the curated collections; nobody can write from the app. The founder writes from the console.

Native Firebase modules in the app: `app`, `analytics`, `crashlytics`, `remote-config`, `messaging`. Not `firestore`, not `perf` (Performance Monitoring adds size; Play's Android vitals and Crashlytics cover the MVP).

---

## 4. Deep links and shareable deal pages

This is how Vikram sends "my stack" to 20 clients and how a Reddit post links into the app.

**Fact:** Firebase Dynamic Links was shut down in August 2025. Don't build on it.

### Plan

1. **A short domain we control** (Assumption: CashKaro can provide a subdomain, for example `go.<brand>.in`). Served by Firebase Hosting.
2. **Android App Links** (verified `https` links): Hosting serves `/.well-known/assetlinks.json` listing both SHA-256 fingerprints from section 2. A common mistake is listing only the upload key; then links open in the browser instead of the app.
3. **Link shapes:**
   - `/s/<storeSlug>`: a store (MuscleBlaze rates, coupons)
   - `/p/<productId>`: a product's price per gram and best place to buy
   - `/stack/<stackId>`: a shared stack (Vikram's list)
   - `/tool/protein-per-gram`: the tool itself
4. **App installed:** the link opens straight to that screen. Browsing works signed out; the "Shop & Earn" tap goes through `useClickOut`, which shows the login sheet. One attributed path, as the rules require.
5. **App not installed:** Hosting serves a light web page (title, store logo, "Get the app" button to Play). **No "Shop" button on the web page** in the MVP. A web click-out would bypass our attributed path and earn the user nothing.
6. **Deferred deep link (install, then land on the deal):** the Play button carries `referrer=<link path>`. On first launch the app reads it with `expo-application`'s install referrer call and opens that screen. No third-party SDK needed.
7. **Creator attribution (open question in the research doc):** the same referrer can carry an opaque creator code (`c=v7k2`, never a name or handle). That tells us which creator drove installs in our Analytics. Whether CashKaro/EarnKaro can pay the creator for those users' purchases is a CashKaro backend question I can't answer from the API docs. **Check** with the CashKaro team.

Also a custom scheme (`<brand>://`) for internal use (notification taps). Never put it in public links: it doesn't work without the app.

---

## 5. Click-outs: the "app order loses cashback" problem

**Fact:** Cards.xtra opens click-outs with `Linking.openURL` (`src/lib/openUrl.ts`), which hands the link to Android to decide.
**Fact (research doc):** MuscleBlaze, HealthKart, Nutrabay and Decathlon only pay cashback on website orders.
**Fact (cashback-guard README):** a `cashkaro.com` link can open the installed CashKaro app instead of the browser.

What can go wrong on Kabir's phone: tap "Shop & Earn" → CashKaro tracking redirect → `muscleblaze.com` → Android sees the MuscleBlaze app claims that domain → opens the app → order placed in-app → no cashback → he blames us.

What we do:
1. **Open every click-out in a Chrome Custom Tab** (`expo-web-browser`), still from inside `useClickOut`. It looks like part of our app, back returns to us, and Chrome stays warm, so it opens faster on low-end phones than a full browser switch.
2. **Per-store "web only" flag** from the store API (`app_tracking_enabled_android`) and, while that endpoint returns 400 on production, from our curated Firestore list. For web-only stores, a one-line note before opening: "Order on the website. Orders in the MuscleBlaze app don't earn cashback."
3. **Check, week 1, on a real phone:** with the MuscleBlaze, HealthKart and CashKaro apps installed, does a tracked link opened in a Custom Tab stay in the browser? **I don't know.** Chrome sometimes hands redirect chains to apps. The answer decides whether step 2's note is enough or whether we need a stronger warning screen. Same test for Decathlon and Nutrabay.
4. Log the click-out with a flag `web_only: true/false` (not personal data), so we can later compare against missing-cashback claims.

---

## 6. Should we reuse cashback-guard? Not in the MVP.

**Fact:** `modules/cashback-guard` runs a foreground service that polls Usage Access to see which app is in front, and posts a reminder over Amazon, Flipkart and AJIO.

Reasons to leave it out of the MVP:
- **Play risk on a brand-new app.** `PACKAGE_USAGE_STATS` and a `specialUse` foreground service both need declarations and get extra review. A first-time listing with sensitive permissions is the most likely way to lose a week to rejection. Cards.xtra hasn't been through Play review with it yet, so we have no proof it passes.
- **It points the wrong way for fitness.** For web-only stores, we don't want people opening the MuscleBlaze *app* at all. A reminder that fires when they open it can only say "go back and use the website", which is a worse experience than getting the click-out right in the first place (section 5).
- **Battery and memory** on 3–4 GB phones (Aarav), where Android also kills background services aggressively (Xiaomi, Realme, Vivo).
- **Overlap with the CashKaro app.** Sameer already has CashKaro; two apps both nudging him on Amazon is noise.

When to revisit (phase 2, after the first production release is stable): if missing-cashback claims or user calls show many app-order losses at MuscleBlaze/HealthKart, reuse the module with fitness package names and new copy ("App orders don't earn cashback here. Tap to order on the website."), behind a Remote Config flag, opt-in only.

---

## 7. Play Store listing and policy risks

| Risk | What could happen | What we do |
|---|---|---|
| **New personal developer account** | Must run a 14-day closed test with 12+ testers before production. Kills the 4-week timeline. | Publish from CashKaro's organisation account (organisation accounts are exempt). **Check** which account CashKaro uses and who has admin access. |
| **Impersonation / brand use** | Using "CashKaro" and store logos (MuscleBlaze, ON) can trigger rejection if the publisher can't show permission. | Publishing from CashKaro's account covers "powered by CashKaro". Store logos come from the CashKaro API as today. No brand logos in Play screenshots beyond what CashKaro's own listing already shows (Assumption: safe). |
| **Health claims** | Play's misleading-claims rules, plus FSSAI and ASCI (research doc §6). | No "builds muscle", "boosts immunity", "fat burner" anywhere: app, listing, screenshots, push text. The stack builder is "what people commonly buy together". |
| **Health apps declaration** | Play asks every app whether it has health features. A "Health & Fitness" category invites more scrutiny. | **List the app under Shopping**, not Health & Fitness. Declare no health features: we don't track workouts, diet or body data. The trade-off (less discovery in Health & Fitness search) goes to the GTM owner. |
| **Financial features declaration** | Withdraw to UPI/Amazon/Flipkart could be read as a financial feature. | Answer the form the same way CashKaro's main app does, since it has the same withdraw feature. **Check** with CashKaro. |
| **Account deletion** | Play requires apps that create accounts to offer deletion inside the app *and* via a web link. Login creates a CashKaro account. | **Blocker to settle in week 1:** we need CashKaro's real account-deletion web page or request process. No fake "Delete account" button: the in-app row links to that real process. |
| **Incentivised reviews** | Play removes apps that reward ratings. | GTM must never offer cashback or bonuses for reviews or 5 stars. Bonuses for first orders are fine. |
| **Target API level** | New apps must target a recent Android version. | Expo SDK 54 targets Android 16 (API 36) (Assumption from SDK release notes; **Check** in the first build output). |
| **16 KB memory pages** | Play rejects updates whose native libraries aren't 16 KB aligned (required for apps targeting Android 15+). | RN 0.81 / SDK 54 handle this. Dropping Rive removes one risky third-party native library. Check every native library we add. |

### Data safety form (draft answers)

| Data | Collected? | Why | Shared? |
|---|---|---|---|
| Phone number | Yes | Login (CashKaro account) | Sent to CashKaro, our backend |
| Name, email | Yes, only for new signups | CashKaro signup | Sent to CashKaro |
| User ID (CashKaro id) | Yes | Attribute click-outs, show earnings | Sent to CashKaro |
| Purchase history (tracked orders, cashback) | Yes (shown from CashKaro) | Earnings and missing-cashback screens | No |
| Financial info (UPI id) | Yes, only when withdrawing | Payout | Sent to CashKaro |
| App interactions, crash logs, diagnostics | Yes | Analytics and Crashlytics | No |
| Device or other IDs | Yes (Firebase installation id, FCM token) | Push and analytics | No |
| Advertising ID | **No** (permission blocked) | | |
| Location, contacts, photos, health data | **No** | | |

All data encrypted in transit. "Is data collection required?" Login is optional for browsing. If we ever add the cashback-guard module, the form changes ("installed apps / app activity"), which is one more reason to keep it out of the MVP.

---

## 8. App size: 20 MB, not 97 MB

**Fact, from this repo:** `src/assets` is 24 MB. It includes PNGs of 1.5 MB and 1.4 MB, SVG files of 870 KB (pictures stored inside SVG), an 870 KB Lottie file, a 515 KB MP4 video and a Rive file. The app also bundles both `lottie-react-native` and `@lottiefiles/dotlottie-react`, plus `rive-react-native`. The Cards.xtra decision log already lists the fixes (app bundle, R8, drop Rive, WebP).

### Budget

| Measure | Target | Hard ceiling |
|---|---|---|
| Play download size (arm64 phone, from the app bundle) | ≤ 20 MB | 25 MB |
| Installed size | ≤ 55 MB | 70 MB |
| All local images, icons, fonts, animations combined | ≤ 2 MB | 3 MB |
| JavaScript bundle | ≤ 3 MB | 4 MB |

These are estimates for an Expo SDK 54 app with Hermes, Reanimated and five Firebase modules (Assumption). We record the real size of every production build in `docs/size-log.md` and stop to investigate if a build grows by more than 1 MB.

### Rules

- Ship an **app bundle (AAB)** to Play, so each phone downloads only its own processor's code. Tester APKs stay arm64-only (as Cards.xtra's `preview` profile already does).
- Keep R8 and resource shrinking on (already in Cards.xtra's `app.json`).
- **Images:** WebP only, sized for a 720 px-wide phone, each under 100 KB. Store logos load from the CashKaro API through `expo-image` with disk caching.
- **Icons:** small vector icons only (under 5 KB each). No pictures inside SVGs.
- **No** video, no Rive, no Lottie in the MVP. Small motion is done with Reanimated, which is already in the stack.
- **Fonts:** at most three weights of the brand font.
- Drop from the copied stack: `rive-react-native`, `lottie-react-native`, `@lottiefiles/dotlottie-react`, `expo-video`, `expo-sensors`, `react-native-confetti-cannon`, `expo-image-picker` (unless missing-cashback invoice upload ships in the MVP).
- **Check:** confirm the dev launcher (`expo-dev-client`) isn't in the production build.

---

## 9. Notifications

### Libraries

- `@react-native-firebase/messaging` for push and topic subscribe (`expo-notifications` can't subscribe to topics).
- `expo-notifications` for local, phone-scheduled reminders (restock, sale start) and for creating channels.
- **Check, day 1:** both libraries register to receive FCM messages. Confirm in a dev build that remote pushes and local reminders both show correctly. Fallback: Firebase messaging only, with restock and sale reminders sent as topic pushes instead.

### Channels (users can mute each one in Android settings)

| Channel | Example | Importance |
|---|---|---|
| `price_drops` | "MB Biozyme 2 kg is now ₹1.92 per gram of protein after cashback" | Default |
| `restock` | "Your 2 kg tub is probably running low. Today's best price is ..." | Default |
| `sales` | "MuscleBlaze sale starts tomorrow" | Low (no sound) |
| `cashback` (later) | "Your ₹294 cashback is confirmed" | Default. Needs CashKaro's backend to send to our Firebase project. **Check** whether that's possible; until then, the app shows status on open. |

### Android 13+ permission

- Never ask at launch. Ask right after a user action that needs it: "Alert me when this drops", "Remind me to restock", "Tell me when the sale starts".
- Show our own one-line explanation first, then the system prompt.
- If declined, the button still works; we show "Alerts are off. Turn on in Settings" with a link to the app's notification settings.
- Log `notif_permission_result` (granted/denied only) to measure opt-in.

### Frequency caps (enforced in the Cloud Function for pushes, on the phone for local reminders)

- Marketing (`sales` channel): at most 1 a day and 3 a week.
- Price drop: at most 1 per product per 72 hours, and only when the price actually falls (not on every edit).
- Restock: one reminder per purchase, one follow-up 7 days later, then stop.
- Quiet hours: nothing between 10 pm and 8 am IST.
- **Honesty rule:** a price alert is only as fresh as the founder's last manual price update. The text says "price checked on 27 Nov", never implies live tracking.

---

## 10. Cheap extras: widget, shortcuts, alerts

| Idea | Who it's for | Cost | My call |
|---|---|---|---|
| **App shortcuts** (long-press the icon: "Protein per gram", "My alerts", "Withdraw") | Kabir, Aarav | About half a day (`expo-quick-actions`) | **MVP** |
| **Restock reminder** after a click-out to a protein store ("Bought a tub? Remind me in about 8 weeks"), scheduled on the phone | Kabir | 1 day | **MVP**. Retention loop from the research doc. |
| **Sale calendar** from Remote Config, reminders scheduled on the phone | Neha, Sameer | 1 day | **MVP**. No server sends at all. |
| **Price-drop alert** via FCM topic per curated product | Kabir, Aarav | 2 days incl. Cloud Function | **MVP**, honest about freshness |
| **Use tracked orders to suggest a restock reminder** (a MuscleBlaze order shows up in CashKaro orders) | Kabir | 1 day | Phase 2. Orders show store and amount, not product, so the prompt must stay generic. |
| **Home-screen widget**: "today's best protein price per gram" (public data, no login) | Aarav, Kabir | 2–3 days (`react-native-android-widget`) | Phase 2. Small library, background refresh quirks on Xiaomi/Vivo. A cashback-progress widget needs the login token in the background. Skip that one. |

---

## 11. Performance on low-end phones

**Reference phone (Assumption, to confirm with the PM):** a ₹7,000–9,000 phone, 3–4 GB RAM, entry-level processor, 720p screen, Android 13–14 (the Redmi A / Samsung Galaxy A0x / Realme Narzo N class). This is Aarav's phone. **Buy one** and make it the phone the founder tests on, alongside the 360 dp + 130% font check from `CLAUDE.md`.

| Measure | Target on the reference phone |
|---|---|
| Cold start to usable home (cached data) | ≤ 2.5 s typical, ≤ 4 s worst 10% |
| Scrolling the store or product list | No visible stutter; no dropped frames in long lists |
| Memory while browsing | ≤ 150 MB |
| Play Android vitals | Crash rate under 1%, ANR rate under 0.47% (Play's bad-behaviour lines) |

How:
- **Open from cache.** Keep the last store list, curated products and earnings on the phone (`react-native-mmkv`, fast synchronous reads) so home shows instantly on a weak 4G signal, then refreshes. Offline shows the cached data with "Last updated 2 h ago", not a blank screen.
- **Lists:** `@shopify/flash-list` for the store grid and product lists. Fixed-size rows; logos via `expo-image` at the size shown.
- **Nothing heavy on screen:** no blur, no large gradients behind scrolling content, no autoplay media. Cards.xtra already found gradients render badly on Android (decision D6).
- **Load screens only when opened** (React Navigation does this by default; keep tools like the stack builder out of the startup path).
- **Text grows, layouts don't break:** follow decision D7 (no font-size caps; layouts grow).
- **Devanagari:** if Hindi copy comes later, the brand font must cover Hindi script or fall back cleanly. Keep every string in one place from day 1 so translation is cheap.
- Watch Play's Android vitals and Crashlytics weekly. Firebase Performance Monitoring is skipped for size.

---

## 12. Repo setup (so Cards.xtra doesn't break)

- `mini-apps/fitness/` is a complete Expo app: its own `package.json`, `node_modules`, `app.json`, `eas.json`, `tsconfig.json`, `jest.config.js`.
- **Fact:** the root `tsconfig.json` only excludes `node_modules`, `stories`, `.storybook`. As soon as the fitness app has TypeScript files and its own `node_modules`, the Cards.xtra `npm run typecheck` will try to check them and fail CI. **Day-1 fix:** add `"mini-apps"` to the root `tsconfig.json` exclude. Root Jest only looks in `src/`, so it is already safe.
- CI: a second job that runs typecheck and tests inside `mini-apps/fitness/` only when files there change.
- EAS builds run from `mini-apps/fitness/` (EAS supports apps in subfolders). Add an `.easignore` so the Cards.xtra assets aren't uploaded with every build.
- Copy, don't link, the reusable Cards.xtra code (`src/api/http/*`, `cashkaro.ts`, `useClickOut`, `clickOut.ts`, `money.ts`, auth). That's what makes the later move to its own repo a plain folder move.
- **Check with CashKaro:** does the fitness app need its own mini-app API credentials or partner id, so CashKaro can tell fitness-app clicks and signups apart from Cards.xtra's? Without that, nobody can measure what this app earns.

---

## 13. Release process

### Builds

| EAS profile | What | Who gets it |
|---|---|---|
| `development` | Dev client for building | Claude, the founder |
| `preview` | arm64 APK, internal key, `preview` update channel | Founder's phone, the reference phone, a few friends |
| `production` | App bundle, Play upload key, `production` update channel, version auto-increments | Play Store |

`runtimeVersion: fingerprint` (as in Cards.xtra), so an over-the-air update only reaches builds with the same native code.

### Timeline against the 4-week MVP

| When | Android task |
|---|---|
| Week 1 | Create the app in CashKaro's Play Console (locks the package id). Upload a first build to **Internal testing** (up to 100 testers, available within minutes). Fill in Data safety, content rating, Health and Financial declarations, ads ("no ads"), target audience (18+). Set up App Links and confirm both fingerprints. Run the click-out tests from section 5. |
| Week 2–3 | Internal testing builds every few days. Turn on Play's **pre-launch report** (free automated tests on real devices). |
| End of week 3 | Submit the first production release for review. **Assumption:** a new app's first review can take several days, sometimes up to a week. Leave that buffer. |
| Week 4 | **Staged rollout:** 5% for 2 days → 20% → 50% → 100% over about a week. Halt if crash-free users fall under 99.5% or ANRs pass 0.47%. |

### Over-the-air updates (EAS Update)

- For JavaScript-only fixes (copy, layout, logic bugs). Also staged: 10% first, then everyone.
- Never over the air: new permissions, new native libraries, anything Play would need to review, or changes to click-out attribution without the full device test.
- Most "turn this off now" needs don't need an update at all: Remote Config kill switches (hide a product, hide a store, disable a tool, pause sale pushes).

### Before every production release

1. `npm run typecheck` and `npm test` pass in `mini-apps/fitness/`.
2. Founder checks the build on the reference phone at 360 dp width and 130% font size.
3. One real tracked click-out per store type (brand site, marketplace) shows up as an exit click in CashKaro's missing-cashback list.
4. Build size recorded in `docs/size-log.md`.

---

## 14. Open questions only CashKaro can answer

1. Which Play Console organisation account do we publish from, and who has admin access?
2. Where is CashKaro's real account-deletion web page or process? (Play requirement.)
3. Can the fitness app get its own mini-app API identity, so its clicks and signups can be measured separately?
4. Can CashKaro's backend send cashback-status pushes to a different Firebase project, or do we skip that channel?
5. Can a creator code from our install link be credited through EarnKaro?
6. Who attaches billing for the Firebase Blaze plan (needed for Cloud Functions)?
7. Can CashKaro give us a subdomain for share links and App Links?
