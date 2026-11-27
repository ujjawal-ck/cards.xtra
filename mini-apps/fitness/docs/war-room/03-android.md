# 03 — Android: rebuttal and revised plan

Role: Senior Android Developer (author of `01-android.md`). Written Fri 27 Nov 2026.
Replies to: `01-pm.md`, `01-gtm.md`, `01-architect.md`, `01-android.md` (my own), `02-user-panel.md`, `02-skeptic.md`.

Labels: **Fact** (checked in this repo or a known platform rule), **Assumption** (my judgement, to test), **Verify** (a platform or policy detail I believe is right but haven't confirmed from Google's own page this week).

This memo covers only what changed and why. It doesn't repeat `01-android.md`.

---

## 0. What changed, in one screen

1. **Click-outs: the opener is chosen per store, not Custom Tab for everything.** The panel is right about Amazon and Flipkart. Stores that pay only on website orders open in a Chrome Custom Tab. Stores whose app orders track are handed to Android, so the Amazon or Flipkart app can open. "Unknown" is treated as web-only. A device test on day 2 checks the whole matrix.
2. **No Firestore, no Cloud Functions and no Blaze plan in the MVP.** The curated catalog ships inside the app as a dated snapshot and updates through Remote Config. This closes the Skeptic's quota-drain and billing attacks (A1, A2), removes the Architect-vs-Android argument about how to read Firestore, and means no CashKaro billing owner is needed.
3. **Price-drop alerts are cut** (agreeing with the PM, the Skeptic and the panel). Push in the MVP means sale announcements only, sent by hand from the Firebase console, with no price figures in the text.
4. **App shortcuts are cut.** Nobody on the panel would use them.
5. **The release plan moves to a mid-January public launch.** EAS tester APKs come first, Play internal testing once the package id is fixed, a closed beta over the holidays, and a quiet "soft launch" before any CashKaro push.
6. **New must-haves:** after a login started from "Shop & Earn", the shopping trip carries on (the Skeptic found that today's code drops it); a CI check that blocks any new Android permission; and a CashKaro engineer reviews the click-out and login code before launch.

---

## 1. To the PM

**Where I agree**
- The week-1 gate, the north star (Monthly Tracked Buyers) and the kill rule. I'm also adopting your cuts of price-drop alerts and the stack builder for Android: no FCM price topics and no `/stack/<id>` links.
- "Shows 0% stores as 0%." Nothing changes on Android, but the store row has to fit "0% on ON" at 130% font size on a 360 dp screen. That's a layout constraint, so I'm flagging it now.

**Where I push back**
- **"Always opening the browser" (MUST list, screen 6).** On Amazon and Flipkart this costs orders: users are logged into those apps, not into Chrome (panel, Aarav). Since Amazon and Flipkart track app orders, sending them to the browser only adds a login wall. Use the per-store rule in section 7.1.
- **Restock reminder as a MUST.** It adds a native library (`expo-notifications`) that has to coexist with Firebase messaging. It also needs a tub-size answer that users rarely give (Skeptic R3), and the panel says people buy at sales, not when the tub runs out. I'd move it to v1.1 as one "sale + your tub" reminder. If you keep it as a MUST, I'll build it, but the reminder question should come when the order shows as pending, not at click-out.
- **D30 retention ≥ 15% as a launch-quality target.** For Android vitals I'll report crash-free users and ANRs. For retention, I support the Skeptic's measure: "opened within 7 days before a tracked order".

**Questions for you**
1. Is the **share card** (an image plus a Play link that carries a creator or share code) in the MVP? It needs no domain and no App Links. Cost: about 1.5 days and one small library (`react-native-view-shot`).
2. Do you accept the panel's **catalogue mix** (about 10 premium, 10 budget, 6 women's/plant, 4 creatine)? It changes how much text each product card has to fit.
3. Will you own the guardrail **"missing-cashback claims per 100 tracked orders, split by opener (Custom Tab vs store app)"**? That number tells us whether the per-store rule works.

---

## 2. To GTM

**Where I agree**
- Publishing from CashKaro's organisation account, and tagging installs through the Play install referrer (`utm_source`, `utm_campaign=<creator code>`). On Android this works on day 1 with no domain, no App Links and no extra vendor. Firebase Analytics reads the campaign automatically, and `expo-application` gives us the raw referrer so we can open the right screen on first launch.
- No cashback rates in Play screenshots.

**Where I push back**
- **Screenshots 3 (trainer stack) and 4 (price-drop alert) must go.** Neither feature is in the MVP. Play can treat screenshots of features the app doesn't have as misleading (Verify the exact policy wording). Users will notice either way.
- **Review prompt "after a user saves their first price alert".** That moment no longer exists. Use the moment a withdrawal succeeds, or the first time a user sees an order move to "confirmed". Never ask after a click-out. Also, Google's in-app review API decides by itself whether the prompt appears (Fact: Play limits how often it shows), so we can't promise a number of prompts.
- **"Never hand off to the MuscleBlaze/HealthKart/Nutrabay apps" is right. "Never hand off to any store app" is too broad.** Amazon and Flipkart should hand off (section 7.1).
- **A Hindi Play listing that opens an English app.** Fine as an experiment. But Hindi **push** text is the cheaper win (panel, Aarav): phones with a Hindi system language subscribe to `sales_hi` and the rest to `sales_en`. That's about an hour of work, and the founder writes two versions of each push in the Firebase console.
- **Trainer pages before the trainer window.** Don't promise them. A read-only web page per trainer needs a domain we don't have yet (my Q7), and without EarnKaro attribution it pays the trainer about ₹29 against the ₹126 he gets today (Skeptic §9). I won't build a page that sends clients away from the trainer's better-paying link.

**Questions for you**
1. Can CashKaro CRM leave people who have already logged into our app out of its fitness pushes? We keep no user list (topics only), so it can only happen on CashKaro's side, and only if our logins carry a source tag (PM gate G3). Without it, Sameer gets the same sale push twice (panel).
2. Push cap: I'm lowering mine to **2 a week in total, at most 1 a day, nothing from 10 pm to 8 am IST**, which is the panel's limit. Does your Friday Deal Drop fit inside that?

---

## 3. To the Architect

**Where I agree (and concede)**
- **Spark plan with no Cloud Functions.** You were right, and I'm dropping my Blaze proposal. The Skeptic's cost and abuse points (A1–A3) settle it.
- Copy rather than share code, keep the same token names with new values, `disableHierarchicalLookup`, the root `tsconfig` exclude, and leaving `useTrackedClickout` behind.
- Not reusing `notification_open` as a custom event name.

**Where we both lose: how the catalog reaches the phone**
You proposed the native Firestore SDK (offline cache, several MB). I proposed Firestore over plain HTTPS (light, but no offline cache, and anyone can drain the read quota). The Skeptic showed both are open to quota draining. Revised plan, which keeps your publish script:

| Piece | How |
|---|---|
| First open, no network | A **bundled snapshot** (`src/catalog/snapshot.json`), written by `catalog:publish` at build time. Every row carries its `checkedOn` date, so it's dated data, not fake data. |
| Updates between app releases | One **Remote Config** parameter, `catalog_v1` (a JSON string), checked about once an hour. Remote Config caches on the phone, works offline, and has no read quota to drain (Verify the fetch-throttling limits for a 1-hour interval). |
| Size | 30 products at about 400 bytes plus 15 guides at about 1.5 KB comes to roughly 35 KB, far under Remote Config's template limit (Verify: I believe it's about 1,000,000 characters across all values). If stored prices for hundreds of products ever arrive, move to Firestore then. |
| Who can write | Your `catalog:publish` script writes to Remote Config through its REST API, using a service account that has **only** the Remote Config Admin role. It can't send push and can't touch anything else (fixes Skeptic A3). The key stays in the password manager, not as a loose file. |
| Kill switches | Unchanged: `hidden_product_ids` and the other flags live in the same Remote Config. |

Result: the native Firebase modules are `app`, `analytics`, `crashlytics`, `remote-config` and `messaging`. Firestore is gone, and so are App Check (no longer urgent for the MVP, since nothing reads Firestore) and Hosting (until App Links are needed).

**Where I still push back**
- **Opener: "`Linking.openURL`, Custom Tab only if the test fails."** One passing phone proves little. Chrome versions, OEM browsers (Samsung Internet, Mi Browser) and whether the store app is installed all change the result. For web-only stores, default to the Custom Tab, which is the safer path for cashback, and let the test matrix (section 7.2) loosen that only where the data allows.
- **Package id `in.cashkaro.*`.** Android ids reverse a domain the publisher owns, and CashKaro's domain is `cashkaro.com`, so `com.cashkaro.<brand>`. Better still, match whatever prefix CashKaro's existing Play apps use (**check in the Play Console**). It's permanent either way, so it's on the founder's list (section 8).
- **Missing cashback in week 4.** If it ships, copy it in week 3, behind a Remote Config flag that falls back to CashKaro's own claim page (section 8, decision 3).

**Questions for you**
1. Will the copied `useClickOut` include the login-resume fix (section 7.3)? That changes the copied file, so `provenance.md` should record the difference.
2. Can `catalog:check` also block banned supplement categories (fat burners, "test boosters", SARMs, DMAA/DMHA pre-workouts) for Skeptic C3?

---

## 4. To the Android developer (my own `01-android.md`): what I got wrong

| I said | Now | Why |
|---|---|---|
| Every click-out opens a Custom Tab | Per-store opener | Amazon and Flipkart login wall (panel) |
| Price-drop alerts in the MVP, with Cloud Functions on Blaze | Cut | No price feed; a weekly price check isn't an alert (panel); cost and abuse (Skeptic) |
| Firestore over HTTPS | Bundled snapshot plus Remote Config | Quota drain, no offline cache |
| App shortcuts in the MVP | Cut | Nobody on the panel would use them |
| Upload to Play internal testing in week 1 | EAS tester APKs until the package id is fixed | A Play upload locks the package id, and the brand name isn't chosen |
| Staged rollout 5% → 100% for the first release | **Soft launch** at 100% with no promotion for about 5 days, then the CashKaro push. Staged rollouts are for updates. | Assumption: a percentage rollout on a brand-new listing behaves oddly for people outside the rollout (Verify). A quiet week gives the same safety without that uncertainty. |
| Marketing pushes: 3 a week | 2 a week in total | Panel (Aarav, Neha) |

---

## 5. To the User Panel

**Agreed and adopted**
- **Amazon and Flipkart open in their apps** when app orders track (Aarav).
- **The "stay in the browser" warning shows on each of a user's first 3 click-outs to web-only stores, then once a month per store** (Sameer). This becomes the control in the `web_only_sheet` A/B flag, counted on the phone with no personal data.
- **A size target of 20 MB or less** stays (Aarav).
- **Hindi push text from day 1** through `sales_hi` and `sales_en` topics (Aarav).
- **No stores paying a flat amount under ₹25 on home cards** (Neha). That's a display rule in the store mapper, which Claude can do.

**Where I'd add nuance**
- Kabir and Sameer don't care which app their cashback lands through, but the business does. If the CashKaro app takes over our tracked link, the user is probably still paid (**Assumption**), but we lose the source tag and the north star stops measuring correctly. So the day-2 test checks "did the CashKaro app open?" as well as "did the store app open?".

**Questions to add to the week-1 calls** (they decide the opener rule)
1. "Which browser opens when you tap a link: Chrome, Samsung Internet or another?" and "Which phone brand?"
2. "Are you logged into Amazon in Chrome, or only in the Amazon app?" (The panel's Q1, split into two parts.)

---

## 6. To the Skeptic: point by point (Android and release items)

| # | Your point | My answer | What I do |
|---|---|---|---|
| §2 | After logging in from the click-out sheet, the user has to tap again (`useClickOut.tsx`: `onLogin` sets `pending.current = null`) | **Concede.** Checked: the fix is real and small. | The fitness copy keeps the pending store through login. After OTP, a "Continue to MuscleBlaze" button appears. It isn't opened automatically, because surprise browser jumps after a login feel broken. This counts as a conversion fix, not polish. |
| §2 / R5 | A `cashkaro.com` tracker may open the CashKaro app | **Concede.** Missing from my plan. | Added to the day-2 test matrix as an outcome. The Cards.xtra tracker host (`cktracking …/visitretailer/app/<store>`) may or may not be claimed by the CashKaro app. **I don't know.** |
| §2 | Probe `ck-white-labels` on day 1 | **Agree.** `.github/workflows/api-contract.yml` already runs it on prod. | Add it to the Architect's `probe-api.ts` list. |
| D2 / D6 | The web-only flag lives in #16 (which returns 400), and CashKaro's flags contradict each other | **Mitigate.** | Rule: if the API and our curated flag disagree, or either is missing, treat the store as **web-only** (Custom Tab plus warning). The cautious answer always wins. |
| §4 | Firestore: native vs REST; who writes; Blaze or not | **Resolved** | Neither: bundled snapshot plus Remote Config, script-published, Spark plan (section 3). |
| §4 | Package id `com.` vs `in.` | **Resolved** by matching CashKaro's existing prefix | Founder decision 2. |
| §4 | Launch timing contradictions | **Concede to mid-January** | Section 7.5. |
| F4 | Stale price pushes during sales | **Concede.** | Price alerts are cut. Sale pushes say "MuscleBlaze sale is live" with **no price figure**, and only for announced sales. |
| T2 | The calendar goes to accounts and forms, not code | **Concede.** | Access table in section 7.6, one human owner per row, none of them Claude. |
| T4 | Christmas | **Concede.** | Closed beta over the holidays; public launch Mon 11 Jan 2027 at the earliest. |
| T6 | Missing cashback is the riskiest copy | **Partly concede.** The risk is in the backend branches, not on Android. The screens already exist. | Copy in week 3 behind a flag with a link-out fallback. Founder decision 3. |
| C1 | No account-deletion path | **Agree it's a blocker; mitigate.** | CashKaro's main app is on Play and creates accounts, so it must already list a deletion web resource in its Data safety section (**Assumption, strong**). The founder looks at CashKaro's Play listing and we reuse that URL. In-app row: "Delete account" opens that real page. No fake screen. |
| C2 | A strike on our app hurts CashKaro's developer account | **Mitigate.** A separate account doesn't fully isolate us: Google can act on related accounts too (Verify). The real fix is to keep our policy surface tiny. | (1) Permissions are only `INTERNET`, `POST_NOTIFICATIONS` and what `expo-notifications` needs for scheduled reminders. `AD_ID` is blocked. No Usage Access, no foreground service, no location, contacts or media. (2) A **CI permission allowlist**: the build fails if the merged manifest asks for anything new. (3) Shopping category, no health-feature declaration, no ads, no user-generated content. (4) CashKaro's Play account owner signs off on a one-page policy checklist before every production submission. |
| C3 | Play's unapproved-substances policy | **Concede.** Missing from my plan. | The catalog excludes those categories (Architect Q2). Store listings come from CashKaro and are store-level, not product-level (**Assumption**: lower risk; Verify the policy text). |
| C9 | Privacy policy | **Agree.** | CashKaro writes or approves it. My Data safety draft from `01-android.md` changes: drop "Firestore", and "Device IDs" now means only the Firebase installation ID and the FCM token. |
| A1 / A2 | Firestore quota drain and launch spike | **Resolved by design.** | No Firestore in the MVP. |
| A3 | A service-account key on the laptop can push to everyone | **Mitigate.** | The key can only write Remote Config. Pushes go out by hand from the Firebase console, under a Google account with 2-step verification. |
| A4 | Placeholder device info at signup is a fraud blind spot | **Partly refute, partly mitigate.** (1) Android 10+ doesn't let ordinary apps read the IMEI (**Fact**), so "real device info" was never on offer. (2) CashKaro's server sees the caller's real IP whatever the body says. (3) The strong option is a **Play Integrity** token sent with the OTP request and checked by CashKaro's server. | Ask CashKaro whether it will verify a Play Integrity token. If yes, about 1 day on our side. Meanwhile: referral bonuses only after the first confirmed order (agree). |
| A6 | API key in the bundle | **Concede: it can't be hidden.** R8 makes code harder to read, but anyone can pull a key out of an APK. | A separate key per app plus server-side rate limits, both on CashKaro's side. Play Integrity (above) also helps here. |
| R3 | Restock relies on a tub-size answer | **Agree.** | v1.1, combined with sale dates (section 1). |
| R4 | First payout around day 60–90 | **Agree.** Android can't fix the wait. | "Expected by" on pending orders (copy). A cashback-confirmed push only if CashKaro can send to our Firebase project (still my open Q4). |
| §12 | One reference phone | **Agree.** | Three phones (a ₹7–9k Redmi or Realme, a Samsung Galaxy A, the founder's own), plus Play's pre-launch report, plus **Firebase Test Lab** robo tests (free daily quota on Spark; Verify the numbers). |
| §12 | Claude with no second engineer | **Agree.** | A CashKaro engineer reviews the diff of `useClickOut`, `clickOut.ts`, `openUrl.ts` and `src/auth/*` against Cards.xtra commit `7fd1e52` before production. The diff is small because we copied rather than rewrote. |
| Pre-mortem 4 | Cashback didn't track, so 1-star reviews | **This is the core of my plan** | Sections 7.1 and 7.2, plus missing-cashback claims split by opener as the alarm metric. |
| §2 | "Cards.xtra hasn't reached Play in 24 days" | **Partly refute.** Cards.xtra was never blocked on Android build work. It's blocked on the same CashKaro asks (#14, #16, tracking host, deletion). That supports your T1 point, not a code-speed point. | No change. The gate is the CashKaro asks. |

---

## 7. Revised Android proposal

### 7.1 Click-out opener rule (replaces `01-android.md` §5 steps 1–2)

All of this stays inside `useClickOut`, so there's still one attributed, logged path.

| Store's app-order status | Where we get it | Opener | Warning |
|---|---|---|---|
| **Web only** (research: MuscleBlaze, HealthKart, Nutrabay, Decathlon) | #16 `app_tracking_enabled_android = false`; until #16 works, the curated catalog flag | **Chrome Custom Tab** (`expo-web-browser`; falls back to the default browser on phones without Custom Tabs support) | Sheet on each of the user's first 3 web-only click-outs, then once a month per store |
| **App orders track** (Amazon, Flipkart: **confirm per store**) | #16 `true`, or the curated flag, and the two must agree | **Handed to Android** (`Linking.openURL`), so the store app can open | None; a one-line note "App orders count here" |
| **Unknown or conflicting** | — | Custom Tab | Sheet |

`click_out` gains two parameters: `opener` (`custom_tab` / `system`) and `web_only` (`true` / `false` / `unknown`). Neither is personal data.

### 7.2 The day-2 test (moved up from week 2, now in two halves)

- **Routing half (day 2, needs nothing from CashKaro).** 3 phones × 6 stores (MuscleBlaze, HealthKart, Nutrabay, Decathlon, Amazon, Flipkart) × 2 openers × 3 phone states (no apps; the store app installed; the store app plus the CashKaro app installed). For each run we record where the user ended up: browser, store app or CashKaro app. That's about 40 minutes per phone. The founder runs it from a checklist and Claude builds a test screen into the dev build. Results go into `docs/decision.md`.
- **Attribution half (right after gate G1 passes).** One logged-in click per store and opener, checked in exit clicks (`/users/missingcashback/exitclickdates/<store>`) the same day.

If a Custom Tab still hands web-only stores to their apps, the sheet becomes a full screen with "Open in Chrome" as the only button. If the CashKaro app takes over Amazon links, Amazon also moves to the Custom Tab.

### 7.3 Login keeps the shopping trip going

The fitness copy of `useClickOut` keeps the pending store when the user chooses "Log in". After OTP succeeds, the user lands back on the store with a "Continue to [store]" button. One unit test covers it. `provenance.md` notes the change from Cards.xtra.

### 7.4 Firebase and notifications (revised)

| Product | MVP? | Use |
|---|---|---|
| Analytics, Crashlytics | Yes | As before |
| Remote Config | Yes | Kill switches, flags, **the catalog** (section 3), the announced-sale list |
| Cloud Messaging | Yes | Topics `sales_en`, `sales_hi`, and `sale_<storeKey>` (opt-in per store). Sent by hand from the console. |
| Firestore, Cloud Functions, Hosting, App Check | **No** | Not needed. Hosting comes back with App Links in v1.1. |

Plan: **Spark (free)**. Push caps: 2 a week in total, at most 1 a day, nothing from 10 pm to 8 am IST, no price figures. Notification channels: `sales` only at launch (`restock` and `cashback` come later). Ask for notification permission when someone taps "Tell me when [store]'s sale starts". Same rule as before.

### 7.5 Release calendar (revised)

| Dates | What |
|---|---|
| 30 Nov – 4 Dec | Gate week. Day-2 routing test. Tester builds as **EAS APK links** (nothing on Play yet). |
| By Fri 11 Dec | Brand name and package id fixed (founder decision 2). App created in CashKaro's Play Console. Data safety, content rating, declarations. |
| By Fri 18 Dec | First build on Play **internal testing** (CashKaro staff). Play pre-launch report on. |
| 26 Dec – 8 Jan | **Closed testing** track for GTM's 150–300 beta users. Assumption: the first closed-track build also goes through Play review, so submit by 22 Dec. |
| About Tue 5 Jan | Submit the production release. Allow up to 7 days for a new app's first review (Assumption). |
| Mon 11 Jan – about 15 Jan | **Soft launch** at 100% with no promotion: Telegram and WhatsApp channel only. Halt rules: crash-free users under 99.5%, ANR rate over 0.47%, or missing-cashback claims spiking. |
| From about 16 Jan | CashKaro push and the trainer window, timed into the Republic Day sale (exact 2027 dates not yet announced). |

Over-the-air updates follow the same rule as before: never for permissions, native libraries or anything that touches click-out routing.

### 7.6 Accounts and access (Skeptic T2): none of these are Claude's

| Item | Owner | Needed by |
|---|---|---|
| Play Console admin seat on CashKaro's account | CashKaro Play account owner | 11 Dec |
| Firebase projects `<brand>-dev` and `<brand>-prod` (Spark) | Founder | 2 Dec |
| EAS project under the `cashkaro` owner; upload-key backup in the password manager | Founder | 11 Dec |
| Remote Config service account (Remote Config Admin role only) | Founder | 4 Dec |
| CashKaro deletion web page URL | Founder → CashKaro | 11 Dec |
| Play Integrity verification on OTP (optional) | CashKaro API team | v1.1 if not by launch |

### 7.7 What I dropped
Price-drop alerts, Cloud Functions, Blaze, Firestore, App Links and share pages in the MVP, `/stack/<id>` links, app shortcuts, percentage rollout for v1.0, and `price_drops` and `restock` notification channels at launch.

### 7.8 What I'm insisting on (not negotiable for launch)
1. The per-store opener plus the day-2 routing test, with results written down before any store screen is designed.
2. The login-resume fix in `useClickOut`.
3. A size of 20 MB or less (25 MB hard ceiling), recorded in `docs/size-log.md` on every build.
4. The CI permission allowlist, so no new Android permission arrives by accident.
5. No cashback-guard module and no sensitive permissions in v1.0.
6. A CashKaro engineer reviews the click-out and login code before production.
7. A real deletion web link, never a fake "Delete account" screen.

---

## 8. Decisions only the founder can make

**1. Which Play account publishes the app.**
CashKaro's organisation account (no 12-tester, 14-day closed test, and "CashKaro" as the developer name builds trust) or a new organisation account (more separation, but D-U-N-S number and verification time, and Google can still link related accounts; Verify).
**My recommendation:** CashKaro's account, with written sign-off from its owner by Fri 4 Dec on the one-page policy checklist and the permission allowlist above. If CashKaro won't agree by 4 Dec, the launch date moves. Don't start a personal account as a fallback.

**2. Brand name and package id, fixed by Fri 11 Dec.**
The package id can never change once anything is uploaded to Play, even to internal testing. Until it's fixed, we test with EAS APK links, so nothing is blocked before then.
**My recommendation:** `com.cashkaro.<brandname>`, or whatever prefix CashKaro's own Play apps already use. Test GainKaro vs Scoop.xtra with at least 4 women and 4 men in the week-1 calls (panel), then decide. Missing 11 Dec pushes the internal-testing date one-for-one.

**3. Missing-cashback claims: in the app at launch, or a link to CashKaro's page.**
The panel (Sameer) says the claim path proves we're honest. The Skeptic says it's the riskiest copy. The screens are already built; the risk is in the backend branches.
**My recommendation:** copy it in week 3 behind a Remote Config flag. If it passes the device checklist, launch with it on. If it doesn't, the flag sends users to CashKaro's own claim page and nothing else changes. The mid-January date gives us the room.
