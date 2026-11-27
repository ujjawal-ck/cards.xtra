# 03 — Architect: rebuttal and revised plan

Role: Senior Software Engineer / Architect (author of `01-architect.md`). Written 27 Nov 2026.
Responding to: `00-research-and-personas.md`, `01-pm.md`, `01-gtm.md`, `01-android.md`, `02-user-panel.md`, `02-skeptic.md`.

This memo only covers what changed and why. Anything in `01-architect.md` not mentioned here still stands.

Labels: **Assumption** = my judgement, not checked. **Verify** = a platform fact I believe but must confirm on day 1. **Ask CK** = only CashKaro can answer.

---

## 0. What changed, in one screen

| # | Was (01-architect) | Now | Why |
|---|---|---|---|
| 1 | Catalog in Firestore, read by the native SDK; App Check in week 4 | **No Firestore at MVP.** The catalog ships inside the app as a checked snapshot, and updates arrive through a **Remote Config** parameter. Firestore, App Check and Blaze all leave the MVP | Skeptic A1/A2 (anyone can drain the free Firestore read quota; the launch spike may exceed it anyway), Android's size concern, and the Firestore REST vs native SDK split all go away at once |
| 2 | Founder publishes with a service-account key kept on the laptop | **No service-account key.** The founder publishes with the Firebase CLI under their own Google login (2-step verification on). The whole Remote Config template lives in git | Skeptic A3: a loose key that can write the catalog and push to every topic is a bigger risk than the job needs |
| 3 | Price-drop alerts via FCM topics + laptop sender in week 3 | **Cut from MVP.** No price-drop alerts, no `pd_*` topics, no `alert_send_log` | PM, Skeptic and Panel agree: a weekly hand check is not an alert. I was wrong to plan it |
| 4 | Stored weekly prices "never cut" | **Not in the app at MVP.** The schema keeps an optional `prices` field so it can return in v1.1 without a migration. The bring-your-own-price (BYOP) calculator is the core ₹/g feature | Skeptic D7/F4, Panel #1/#2: a price board that hides itself in sale weeks hurts more than it helps. Founder decision 3 below |
| 5 | 5 founder-curated stacks, including a "women" stack | **Cut.** `stacks.csv` is removed from the schema | Panel #10 (nobody wants them; Ishita finds the women's one patronising; Vikram sees them as competition), Skeptic C4 |
| 6 | Every click-out through `Linking.openURL`; Custom Tab only if a test failed | **Open mode is chosen per store**: stores where app orders track open normally (Amazon, Flipkart can go to their apps); web-only and unknown stores open in a Chrome Custom Tab with the warning sheet | Panel #3 (Aarav is logged into the Amazon app, not Chrome). Android wanted Custom Tabs for everything; this is the middle |
| 7 | Web-only sheet `once_per_store` | **First 3 click-outs to web-only stores, then once every 30 days per store** | Panel #4 (Sameer forgets) |
| 8 | Device test of store-app hand-off in week 2 | **Day 2 of week 1**, with the CashKaro app also installed | Skeptic R5; our own `cashback-guard/README.md` |
| 9 | Missing cashback copied in week 4, cut first if late | **Copied behind a Remote Config flag, off by default.** A "Report missing cashback" row is never cut: it opens the in-app flow when the flag is on and CashKaro's own claim page when it's off | Panel #7 (Sameer needs to see a claim path) vs Skeptic T6 (riskiest copy). The flag gives both |
| 10 | Package id `in.cashkaro.<brand>` | **`com.cashkaro.<brand>`**, or whatever reverse-domain CashKaro already uses for its apps | Android is right: `cashkaro.com` reversed is `com.cashkaro`. I concede |
| 11 | Week-1 gate on 4 of 7 stores, assumed CK answers in days | **The 4-week clock starts on the day the API proof passes, not on 30 Nov.** Before that, Claude only builds pieces that don't need the API | Skeptic T1: these issues have been open since 9 Nov |
| 12 | Share pages for stacks in v1.1 | **No App Links, no share pages, no image card at MVP.** A plain-text share with a tagged Play link ships instead | Skeptic §13 cut; trainer pages are out of MVP |

Net effect on the app: **two fewer native modules** (`@react-native-firebase/firestore`, and no App Check), **no paid Firebase plan**, **no secret on any laptop**, and about **5 build days freed**, which go to the click-out work (row 6) and the API-independent demand test (section 3.6).

---

## 1. To the PM

**Agree.**
- Your scope is the only one built on data we have. I'm adopting it as the build scope. Where my 01 memo planned more (price alerts, stacks, weekly prices), I've removed it.
- "Where to buy [brand]" as MUST, with 0% shown as 0%. It's the best use of the API and the panel ranks it first.
- Monthly Tracked Buyers as the north star, and the kill rule written now.

**Push back.**
- **Restock reminder as MUST.** The panel rates it low on its own (Aarav buys at sales, Kabir knows when his tub runs out), and the Skeptic (R3) is right that asking "how big was the tub?" at click-out is asking before anyone has bought. It costs me about a day, so I'll build it, but differently: the prompt appears on the **order detail screen once a fitness order shows as pending**, not at click-out. It goes third on the cut list. If fewer than 20% of people shown the prompt answer it in the first month, we remove it.
- **Plant / lactose-free / type filters should be MUST, not SHOULD.** The tags already exist in my schema. The filter is about half a day. Without it Ishita sees nothing she buys (panel #9).
- **"Effective ₹/g after cashback" in your calculator spec** must be shown as two numbers, never one netted figure: "₹2.61/g per label claim, plus about ₹294 back (est., in about 45 days if not returned)". See Skeptic F3. This is a display rule I'll enforce in one component (`CashbackEstimate`), so no screen can show a netted price by accident.

**Questions for you.**
1. Your G1 names 8 stores including MuscleTech. My probe list has 7 (no MuscleTech, which the research says is sold through Hyugalife). Which list is the gate list? I propose: MuscleBlaze, HealthKart, Nutrabay, Hyugalife, Decathlon, Amazon, Flipkart.
2. Restock reminder: will you accept the "below 20% answer rate → remove" rule now?
3. The 30-product mix: will you sign off the panel's split (about 10 premium, 10 budget, 6 women's/plant, 4 creatine)? I'll make `catalog:check` warn if the published catalog drifts far from it.

---

## 2. To GTM

**Agree.**
- The Telegram/WhatsApp channel before the app exists. It's the cheapest demand test available and needs no code.
- The honest K-factor (0.1–0.3), new-to-CashKaro as the metric, and the 10% holdout.
- The ₹/g index on the CashKaro blog. I can make it come from the same catalog files as the app (section 3.6), so the web index and the app never disagree.

**Push back.**
- **"The 30-product price list is a GTM requirement."** I disagree for the app, and agree for the web. A monthly index on a web page is one dated snapshot: honest by design, because nobody reads a dated table as live. Inside the app, the same prices look current and go stale between checks. So: monthly dated index on the web, no stored prices in the app at MVP. That's founder decision 3.
- **The deep-link plan (Firebase Hosting + App Links + Play Install Referrer).** The approach is technically right and I confirm it for v1.1. It is not in the MVP: it needs a domain from CashKaro, both signing fingerprints, and a page per share type. For MVP, shares are plain text with a Play link carrying `referrer=utm_source=share_ppg&utm_campaign=<code>`. Firebase reads that at install with no extra code. We get channel attribution; we lose landing on a specific screen after install.
- **Remove from your plan everything that ships later:** the "personal stack page" in the trainer offer (panel #5), the stack and price-alert Play screenshots, the "after first price alert" review prompt (use "after first withdrawal" only), and "featured placement" for Hyugalife (it contradicts your own "What we don't do"). If the trainer pitch has nothing left but a badge, that's the Skeptic's E1 point, and it should be faced, not hidden.
- **`click_out` carrying the creator code.** I can log the install source we read at first launch (`utm_campaign`) as a user property and attach it to `click_out`. That gives "clicks per trainer" in our analytics. It does **not** pay the trainer anything: the CK tracker link has one user slot, and it's the shopper's. Paying trainers needs CK backend work (Ask CK, unchanged from 01).

**Questions for you.**
1. Your Ask 8 ("tracked orders per click id"): if CK says no, will you accept my on-phone proxy (section 3.7) as the interim north-star measure, with its weakness stated in every report?
2. Can the launch date move to mid-January (the Skeptic's T4)? From the engineering side, a 4 Jan public launch is only possible if the API proof passed by 30 Nov, which it hasn't.

---

## 3. To the Android developer

**Agree.**
- 20 MB download budget, no Rive/Lottie/video, `size-log.md`, staged rollout, EAS Update rules, the reference ₹7–9k phone, notification permission only on a user action, no cashback-guard at MVP, and `com.cashkaro.<brand>`. All adopted.
- Separate Firebase projects (dev and prod) and a separate EAS project.

**Push back.**
- **Firestore REST with the founder editing in the console, Cloud Functions, Blaze.** We were both partly wrong. Your REST approach saves size but loses offline caching and still leaves a public quota anyone can drain. My native SDK keeps caching but adds size and the same quota problem. Remote Config fixes both: it's already in the app, it caches on the phone, and it has no per-read billing. Cloud Functions are no longer needed because there are no price-drop pushes. Sale pushes are sent by hand from the Firebase console, which needs no function. So **Spark (free) plan, no billing owner needed**, which also removes your open question 6.
- **Custom Tab for every click-out.** The panel's Amazon point is real: in a Custom Tab, Aarav is logged out of Amazon, his address is missing, and he gives up. Amazon and Flipkart track app orders. So the open mode is chosen per store (section 4.2). Custom Tab stays for web-only stores and for any store we can't classify.
- **App shortcuts in MVP.** The panel says nobody uses them. Cut, half a day saved.
- **Sale calendar with phone-scheduled reminders.** If a sale date changes after the phone schedules a reminder, the phone fires a wrong reminder unless the user opened the app in between. A topic push sent from the console is correct at the moment it's sent. So: sale alerts are console-sent FCM topic pushes (`sale_<storeKey>`, `sales_all`), only for announced sales, and with no price figures (Skeptic F4/F8).

**Questions for you.**
1. Day 2 device test: can you write the exact test script (phones, apps installed, which links, what counts as pass)? I'll provide the probe links. The CashKaro app must be on the test phone.
2. Does `expo-web-browser`'s Custom Tab stop Chrome from handing a redirect to an installed app? I don't know, and I haven't found a definitive answer. If it doesn't, the warning sheet becomes a full screen for web-only stores.
3. With Firestore gone, the native Firebase modules are `app`, `analytics`, `crashlytics`, `remote-config`, `messaging`, plus `expo-notifications` for local restock reminders. Do you still want the day-1 check that `expo-notifications` and RNFirebase messaging coexist? I do.

---

## 4. To the Architect (me, in 01)

Things I got wrong, plainly:

1. **I built for the union of everyone's ideas.** Price alerts, stacks and a weekly price board were in my weeks 2–3, against the PM's cuts. That's how three products ended up in one plan (Skeptic §4).
2. **I treated App Check as a week-4 task.** A public read-only document on the free plan is a quota anyone can burn. I've now removed the document rather than defend it.
3. **I put a write-everything key on a laptop** to avoid paying for Cloud Functions. The fix that costs nothing is to use the founder's own login and Remote Config's version history.
4. **I scheduled the store-app hand-off test in week 2.** It is the test most likely to kill the product, so it goes first.
5. **I sized the gate on CashKaro answering in 3 days.** The record says otherwise.

What I keep from 01, unchanged: copy-not-share with `provenance.md`; same token names with new values; the root `tsconfig` exclude as commit 1; the liftability checks (no imports outside the folder, `disableHierarchicalLookup`, separate CI); "price after cashback only where a rate row exists in today's API response"; no user data stored by us; the event list (minus alert and stack events).

### 4.1 The revised catalog pipeline

```
catalog/*.csv (in git, founder edits)        ← products, stores, brand-stores, verify guides, sales
        │  npm run catalog:check             ← CI and before every publish; blocks bad rows
        ▼
build/catalog.json                           ← one generated file
        ├─► bundled into the app             ← the app always has a valid catalog, even offline on first launch
        ├─► remoteconfig.template.json       ← parameter `catalog_v1` (JSON string)
        │      npm run catalog:publish       ← shows a plain-English diff, asks y/n,
        │                                       then `firebase deploy --only remoteconfig` under the founder's login
        └─► web/index.html                   ← the ₹/g index + verify-guide pages for the demand test and the blog
```

On the phone: read `catalog_v1` from Remote Config, check it with the same zod schema, and use it only if it's valid **and** its `version` is newer than the bundled one. Otherwise use the bundled snapshot. A broken publish can never blank the app.

Sizes: 30 products, 15 brands' store lists and 10 guides come to roughly 30–60 KB of JSON (**Assumption**, measured on the first real file). **Verify on day 1:** deploy a 100 KB parameter to the dev project and confirm Remote Config accepts it and the phone reads it. If it doesn't fit, the fallback is a static JSON file on Firebase Hosting, read through `client.ts` with the bundled snapshot as the floor.

Rules that come with it:
- **The template in git is the only source.** Every flag and the catalog live in `remoteconfig.template.json`. The publish script first downloads the live template; if someone changed it in the console, the script stops and shows the difference rather than overwriting it. The one exception is an emergency kill switch flipped in the console, which the script then asks to pull back into git.
- **Rollback is free:** Remote Config keeps past template versions, and the console has a one-click rollback (**Verify** how many versions are kept).
- **Freshness:** the app fetches Remote Config at most once an hour and applies new values on the next app open. The catalog only holds label facts and guides, so an hour is fine.
- **A second admin:** one CashKaro engineer gets Owner access to both Firebase projects, so the founder's laptop and login are not a single point of failure (Skeptic §12).

### 4.2 Click-out, revised

One path still: `useClickOut` → `launch()`. What's new is how `launch()` opens the link.

| Store's app orders | Where this comes from | Opens with | Warning sheet |
|---|---|---|---|
| Track (Amazon, Flipkart, if the API says so) | Store page (#16) `app_tracking_enabled_android = true`, and `stores.csv` doesn't say otherwise | `Linking.openURL` (the store's app may take it) | None |
| Don't track (MuscleBlaze, HealthKart, Nutrabay, Decathlon per research) | API `false`, or `stores.csv` `appOrdersTrack: no` | Chrome Custom Tab | First 3 web-only click-outs, then once every 30 days per store |
| Unknown or conflicting | #16 down, or the API and the store's own terms disagree (Skeptic D6) | Custom Tab | Same as above |

When the API and our curated file disagree, the cautious answer wins: Custom Tab plus warning.

Two fixes to the copied hook:
1. **Resume the click-out after login.** Today `onLogin` clears `pending.current`, so a guest who logs in from the click-out sheet lands back on the store page and must tap again (Skeptic, confirmed in `src/lib/useClickOut.tsx`). In the fitness app, the pending target survives login and opens once the profile id is known. It never opens unattributed. Cards.xtra has the same leak; it should get the same fix separately.
2. **Log `open_mode`** (`app` / `custom_tab`) and `web_only` on `click_out`, so missing-cashback claims can later be compared by mode.

**Ask CK (new):** what domain does the tracker redirect go through? `openUrl.ts` shows a `cktracking…/visitretailer` link. If that domain or a later hop is `cashkaro.com`, and the CashKaro app is installed, Android may hand the click to the CashKaro app, where a different account may be logged in. The day-2 test checks this.

### 4.3 Data model changes

- `stores.csv` gains: `appOrdersTrack` (`yes` / `no` / `unknown`, with the source link and date), `couponKeepsCashback` (`yes` / `no` / `unknown`, default `unknown` until CK gives the rule; panel #15), `multiBrand` (true for Nutrabay, Hyugalife, Amazon, Flipkart).
- `brand-stores.csv` (new; replaces `authorisedStoreKeys` on products): brand → store, with `sellerListSource` = the **brand's own** published list URL and date, or empty. If it's empty, the app says "This brand doesn't publish a seller list" (Skeptic F5). We never compile one ourselves. Optional `ckRateRowRef` per row for "Where to buy".
- `products.csv`: `type` is an allowlist (`whey_concentrate`, `whey_isolate`, `whey_blend`, `plant_protein`, `creatine`, `mass_gainer`, `multivitamin`). Pre-workouts, fat burners, "test boosters" and anything else are rejected by `catalog:check` (Skeptic C3). A new `flavourNote` field records which flavour/pack the label facts came from.
- Removed: `stacks.csv`, `alert_send_log`, `catalog_snapshots`, `catalog_meta`.
- `sales.csv` (new, tiny): announced sales only, each with a source link. `catalog:check` refuses a row without a source (Skeptic F8).

### 4.4 Display rules enforced in code, not in copy review

- Every ₹/g figure renders through one component that always appends "per label claim". There is no "best value" badge component at all, so nobody can add one by accident (Skeptic F2).
- The ₹/g list defaults to sorting by product name. ₹/g is a column the user can sort by.
- Cashback is always a second line ("+ about ₹294 back, est."), never subtracted from a price (F3).
- Home cards skip stores whose live rate is a flat amount under `home_min_flat_rate_paise` (Remote Config, default 2500 = ₹25). They still appear in the full store list (panel #14, Neha's Decathlon ₹4).
- No screen says "best cashback". The strongest word is "highest live rate", and only next to a rate row.
- A lint test fails the build if user-facing strings contain banned claim words ("builds muscle", "burn fat", "boost", "genuine guaranteed", "best price", "fake").

### 4.5 What the gate looks like now

The 4-week clock starts at **API proof**, defined as all of these on production, from `tools/probe-api.ts` (read-only GETs plus one real logged-in click by a tester):

| Tier | Must be true | If only this tier passes |
|---|---|---|
| **A (required to start the app)** | Fitness stores come back **with live rates** for at least 5 of the 7 gate stores, including MuscleBlaze and one marketplace (via #14, via the `ck-white-labels` category the nightly contract CI already calls on prod, or per-store fetches); **and** a tester's click appears in `exitclickdates` the same day | Build the app. Multi-brand stores show "Up to X%, rates vary by brand: see store". "Where to buy" lists stores without per-brand rates. No cashback estimates anywhere |
| **B (full product)** | Store page #16 works for those stores (rate rows, app-tracking flag, confirmation days, coupons) | Everything in the PM's MUST list |

Day 1 of the probe includes `ck-white-labels`. The Skeptic found it in `.github/workflows/api-contract.yml` and none of us had tried it.

### 4.6 What Claude builds before the gate passes (nothing here is wasted)

1. Commit 1: `"mini-apps"` in the root `tsconfig.json` exclude.
2. `tools/probe-api.ts` and the recorded responses that become test fixtures.
3. The `catalog/` files, `catalog:check`, and the pure maths (`pricing.ts`: ₹/g in paise, the cashback estimate, the "suspiciously cheap" check), all with tests.
4. **The demand-test web page**, generated from the same catalog: the ₹/g index (BYOP-style: label facts with the founder's dated monthly prices, "per label claim") and 10 "how to verify [brand]" pages. Links go to CashKaro's **public** store pages, where CashKaro does its own tracking; there's no click-out of ours to bypass. It's hosted on Firebase Hosting (free plan; **Verify** that the daily transfer limit covers about 5,000 views a day) or pasted into the CashKaro blog. This is the Skeptic's demand test, and it's also GTM's index and SEO content.
5. The app scaffold, copied infrastructure and login, running against production.

What Claude does **not** build before the gate: store screens, "Where to buy", click-out UI, earnings. They depend on response shapes we haven't seen on production.

### 4.7 Measuring tracked orders without waiting for CK (interim north star)

When a signed-in user opens Earnings, the app already fetches their orders. On the phone we keep a 30-day list of our own click-outs (store key and date, nothing else). When a new pending order appears for a store the user clicked out to from our app in the previous 7 days, we log `tracked_order_seen` with `store_key` and `days_since_click`. There's no amount and no order id.

The weakness, stated in every report that uses it: the order may have come through the CashKaro app or website instead, and users who never open Earnings aren't counted. It's a proxy until CK can count by source (Ask CK, unchanged). It costs about half a day.

---

## 5. To the User Panel

**Adopted:** per-store open mode (your #3), 3-times warning (#4), missing-cashback path never cut (#7), catalogue mix (#8), filters as MUST (#9), founder stacks cut (#10), restock pinned to a real order (#11), gym-buddy invite as a quiet Profile row only (#12), ₹25 home-card floor (#14), coupon line with "unknown" until CK answers (#15), Hindi share **text** from day 1 (strings only, no Hindi UI).

**Not adopted, with reasons:**
- **"Check the top 15 every day or two during sales" (#1, #2).** I can build that in an afternoon. The founder can't sustain it: the Skeptic's hours table already has them at 35–50 hours a week. A daily check that slips on day 3 of a sale is the exact failure in the Skeptic's pre-mortem #3. So stored prices stay out of the app until someone other than the founder owns them (founder decision 3).
- **Aarav: "show what my next order would add" to the ₹250 bar.** I like it, but we don't know his next order's value or rate. A version that works: on a store page, "a ₹1,000 order here adds about ₹70 (est.)", using the live rate and a fixed example amount. I've put it on the v1.1 list, not MVP.
- **Kabir: "is BIOX + cashback allowed?"** I'm adopting the field, but it shows "unknown" until CashKaro states the rule. We will not guess.

**Questions back to the panel (for the real week-1 calls):**
1. Aarav: if you share a product page from the Amazon app into our app, would you then type the price? (This tests whether an Android share target is worth building in v1.1 to cut BYOP from 4 steps to 2.)
2. Kabir: with no stored prices, is BYOP plus "Where to buy" with per-brand rates enough to open us before buying? If most say no, the product is weaker than we think, and that's what the kill rule is for.

---

## 6. To the Skeptic: point by point (my area)

| # | Your point | My answer | How |
|---|---|---|---|
| D1–D3 | No stores, #16 400, no tracking host | **Concede.** The clock starts at proof (4.5), not on a date | Tiered gate; `ck-white-labels` probed on day 1 |
| D4 | Headline rates mislead | **Concede.** It was already in 01; it's now enforced in one component | Estimate only with a rate row; multi-brand stores flagged |
| D5 | Rate-row links break silently | **Mitigate.** Runtime: no matching rate row today → no estimate. Plus a nightly probe (same pattern as `api-contract.yml`) that fails if a referenced row disappears and emails the founder | Ask CK whether rate-row ids are stable; if not, match on brand text and test it |
| D6 | API flags contradict store terms | **Concede.** The cautious value wins | `appOrdersTrack` in `stores.csv` with a source; a pre-launch audit of the top 8 stores is recorded in `decision.md` |
| D7 | No product prices, ever | **Concede.** BYOP is the core; stored prices are out of the app at MVP | 4.6, founder decision 3 |
| D8, A6 | One key for two apps | **Concede, and I insist on it.** A separate key per app is a CK config change, zero code for us | If refused, ask whether the tracker URL accepts a sub-id parameter as a fallback tag (Ask CK) |
| F2 | ₹/g rewards overstated labels | **Concede** | "per label claim" everywhere, no badge component, name sort by default (4.4) |
| F3 | Netted price | **Concede** | Two-line display only (4.4) |
| F4 | Stale price pushes | **Moot**: price pushes are cut. Sale pushes carry no figures | — |
| F5 | Compiled seller lists | **Concede** | Brand-published lists only, with source and date (4.3) |
| F6 | Cheap-price warning vs a stale reference | **Concede, and it's now moot at MVP**: with no stored prices there's no reference price, so the warning only uses the founder's monthly index price when it's under 7 days old. In practice it will rarely show. I'd rather it rarely shows than shows wrongly | — |
| T2 | Calendar time is accounts, not code | **Concede.** A week-1 "accounts and access" list with an owner per row; none of it is Claude's | Section 7 |
| T6 | Missing cashback copy is risky | **Mitigate**: copied behind a flag, off by default; the claim row links to CK's page until a CashKaro engineer and one real claim test sign it off | 0, row 9 |
| C1 | No account deletion | **Concede. It's a launch blocker, not a build blocker.** The Profile row opens CashKaro's real deletion page. If CK has none, we don't submit to Play | Ask CK (unchanged) |
| C3 | Play's unapproved substances | **Concede** | `type` allowlist in `catalog:check` (4.3) |
| A1, A2 | Firestore quota abuse and spike | **Resolved by removing Firestore** | 4.1 |
| A3 | Laptop key | **Resolved: no key** | 4.1 |
| A4 | Signup fraud: placeholder device data, IP `0.0.0.0` | **Partly outside our control.** We will not wire `referral_user` until CK confirms it and pays only after a confirmed order. The real IP can only be added honestly by CK's server | Ask CK |
| R3 | Restock relies on self-report at the wrong time | **Concede** | Prompt on pending order; 20% answer-rate rule |
| R5 | Cashback lost to brand or CashKaro apps | **Concede** | Day-2 test; per-store open mode; `open_mode` logged |
| §12 | Claude is unreviewed | **Concede** | A CashKaro engineer reviews `useClickOut`, `clickOut.ts`, `openUrl.ts`, `auth/` and `http/tokenManager.ts` before Play submission. CI also runs typecheck, tests, `catalog:check`, the no-hex scan and the claim-word scan |
| §2 | "Cards.xtra proves the opposite" | **Partly refute.** Cards.xtra's code reached a working state within weeks; it's stuck on CK backend asks and Play setup. That doesn't show 4 weeks of code is fine. It shows that **the weeks that matter are the ones outside the code**, which is why the clock now starts at API proof and Play/account setup runs in parallel from day 1 | — |

---

## 7. Revised plan (engineering)

### Week 0: proof (starts now; no fixed length)

| Who | Work |
|---|---|
| Claude | Commit 1 (tsconfig exclude); `probe-api.ts` including `ck-white-labels`; catalog files, `catalog:check`, pricing maths with tests; demand-test web page; scaffold plus copied infrastructure; login working on prod; Remote Config 100 KB check |
| Founder | Send the Ask list (one email, one owner per row); 30 products of label facts (~1 h) with the panel's mix; 10 verify guides from brands' own pages (~1.5 h); start the channel; 10 user calls including the panel's 6 questions |
| Founder + Android | **Day 2: store-app hand-off test**, with the CashKaro app installed |

Accounts and access list (owner for each, nothing for Claude): Play Console account and admin; account-deletion URL; separate API key or source tag; tracker domain; Firebase dev/prod projects with a second CK Owner; EAS project; brand name with an IP India search; legal review of 4 items (share text, cashback display, push templates, Play listing).

### Weeks 1–4 (counted from proof)

| Week | Build | Done when |
|---|---|---|
| 1 | Tokens; store list and store page (Tier A or B); click-out with per-store open mode, resume-after-login, warning sheet | A tester's click-out from the store page appears in their CK exit clicks, in the right open mode, on 3 phones |
| 2 | "Where to buy [brand]"; BYOP ₹/g calculator with filters; verify guides; plain-text share with tagged Play link | Kabir's question is answered with live per-brand rates and a ₹/g that says "per label claim" |
| 3 | Earnings with ₹250 bar and "expected by"; orders; withdraw; restock prompt on pending orders; sale topic subscribe; Remote Config flags; analytics including `tracked_order_seen` | A console-sent sale push reaches a subscribed phone and opens the store |
| 4 | Missing cashback behind a flag; Crashlytics; privacy text (written or approved by CashKaro); data safety; deletion row; production AAB; CK engineer code review | AAB on internal testing; device checklist at 360 dp / 130% passes on the reference phone |

Then internal testing over the holidays and a public launch into the Republic Day sale, if the proof passes by about 7 Dec. If it passes later, the launch moves by the same amount.

### Cut order if late (revised)
1. Restock prompt
2. Sale topic pushes (keep the calendar as a list in the app)
3. Plain-text share
4. In-app missing cashback (the claim row stays, linking to CK)

**Never cut:** login; attributed click-out with per-store open mode and warning; store page with rate rows (Tier B) or honest "see store" (Tier A); "Where to buy"; BYOP ₹/g; verify guides; earnings and withdraw; the claim row; kill switches.

### What I'm now insisting on
1. No app UI until Tier A passes.
2. A separate API key or source tag before launch. Without it, nobody can say whether this app earns anything, and one key rotation kills two apps.
3. The day-2 hand-off test, and its result written in `decision.md` before any click-out UI is built.
4. No price figure in the app that a person typed in on a different day than the user is reading it, at least for MVP.
5. A CashKaro engineer reviews the money and auth code before Play submission.

---

## 8. Decisions only the founder can make

**1. When does the clock start, and what pauses on Cards.xtra?**
Options: (a) start the 4 weeks on 30 Nov regardless and build UI against staging; (b) start at API proof, and until then build only the API-independent pieces plus the demand-test page.
**My recommendation: (b).** UI built on staging shapes is the most likely work to be redone, and (b) still produces the catalog, maths, scaffold and a public demand test. Also write down which Cards.xtra work pauses while this runs (Skeptic T5). My suggestion: Cards.xtra gets bug fixes only.

**2. Whose Play developer account?**
Options: (a) CashKaro's organisation account (fast, trusted developer name, but a policy strike on this app can affect the account that holds CashKaro's main app; Skeptic C2); (b) a new organisation account for the new brand (isolated, but needs company verification and possibly the 12-tester, 14-day closed test; **Verify** both).
**My recommendation: ask for (a) in writing from the account owner and legal this week, and start the paperwork for (b) in parallel on the same day** so a "no" doesn't cost two weeks. The engineering is identical either way; only the package id needs to be final first.

**3. Stored prices in the app: not at MVP, or with a named second owner?**
Options: (a) no stored prices in the app at MVP: BYOP calculator plus a monthly dated ₹/g index on the web; (b) a weekly in-app price board, only if someone other than the founder commits to checking prices (Skeptic §12 suggests a CashKaro intern), with daily checks of the top 10 during announced sales.
**My recommendation: (a) for launch.** Move to (b) in v1.1 only after that person has kept the routine for 4 straight weeks before it goes live. The schema already supports it, so turning it on later needs no migration.
