# 03 — GTM rebuttal and revised plan

Role: GTM & Growth Strategist (author of `01-gtm.md`). Written 27 Nov 2026, after reading `00`, `01-pm`, `01-architect`, `01-android`, `02-user-panel` and `02-skeptic`.

This file only covers what changed and why. Anything in `01-gtm.md` not mentioned here still stands. Labels: **Estimate** = a number I worked out, not data. **Assumption** = not confirmed. **Ask** = needs a CashKaro team.

---

## 0. What changed, in one table

| Topic | `01-gtm.md` said | Now | Why |
|---|---|---|---|
| Lead message | "Rupees per gram, after cashback, from a seller you can trust" | "Which store pays cashback on your brand, the ₹/g on the label, and how to check your tub" | Skeptic F1–F3 (we can't vouch for "genuine", label grams can overstate, cashback is conditional). The panel ranks "Where to buy this brand" with honest 0% rows as the top pull |
| Launch | Beta 26 Dec, public Mon 4 Jan | **Content goes live now. App: quiet launch when Play approves, loud launch tied to a sale** (section 6.2) | Skeptic T1, T4: API gate unmet, Christmas, Play review |
| Trainers | "Our distribution", 50 founding trainers, stack pages | **A pilot with 15 trainers**, no stack page promised, honest maths | Skeptic §9 and Vikram: EarnKaro pays a trainer about 4x more |
| CashKaro store-page banners | "Highest intent" touchpoint | **Dropped** | Skeptic P2: it adds an install step at the moment someone is about to make a tracked order |
| Partnerships | Rate boosts + Hyugalife "featured placement" | Featured placement **dropped**. Rate boosts moved to month 2, shown only as API rates with an end date | It broke my own "no sponsored ranking" rule (Skeptic §4) |
| Loops | 5 loops, 3 of them on features the PM cut | 2 loops at launch (share card, channel + sale reminders), 1 in month 3 (receipt card) | Built on the PM's scope, as the Skeptic asked |
| K-factor | 0.1–0.3 | **0.05–0.15** | Trainer pages and price alerts are gone |
| 90-day installs | 20,000–40,000 | **7,000–14,000** | Channels cut, smaller trainer pilot, later launch |
| 90-day users with a tracked order | 2,500–5,000 | **700–1,400** | Same |
| CashKaro Asks | 9 | **5**, with one sponsor owning them | Skeptic P3: about 15 favours across 8 teams with no owner |
| Founder GTM hours | 6–8 a week (really 10+) | **4–5 a week** | Skeptic T3 |

---

## 1. To the PM

**Agree:**
- Your scope is the base for GTM. I've removed everything you cut from my loops, screenshots and review-prompt timing.
- Monthly Tracked Buyers as the north star, and your kill rule. I'm adding one GTM line to it (section 6.7).
- Kabir first, Aarav second through creators.

**Push back:**
1. **The share card should be MUST, cut to the smallest version.** It should be an image made on the phone, plus a plain Play Store link with a `utm_source=share_card` tag. No hosted page and no App Links. Firebase Analytics reads the Play install tag by itself (Architect §8.3), so this needs no new infrastructure. **Estimate:** 1–2 days of Claude's time. Without it, the launch has no loop at all, and every install has to come from a channel. It's the first thing to cut if week 4 slips. It must not be cut before week 4.
2. **The catalogue mix is a GTM requirement, not a detail.** I back the panel's split: about 10 premium, 10 budget, 6 women's/plant, 4 creatine. The "pink tax" content and Aarav's Hindi WhatsApp channel both need those products on day 1.
3. **Plant/lactose-free filters should move to MUST** (panel #9). They only need tags the founder enters with the catalogue anyway.
4. **Missing-cashback claims should rank above restock reminders** on the cut list (panel #7). From the GTM side, it's our defence against 1-star reviews. A user with nowhere to complain inside the app complains on the Play listing.
5. **Brand name:** "Karo" gets instant trust from CashKaro users (Sameer), but CashKaro users are the audience that tells us least. I'd decide on the week-1 calls, as the panel suggests, with at least 4 women in them. No preference from me until then.

**Questions:**
- Will you accept the smallest share card (point 1) as MUST?
- In the week-1 calls (G4), can you add two of my questions: "Where do you hear about supplement deals today: which group, channel or creator?" and "Would you join a Telegram or WhatsApp channel just for supplement deals?"

---

## 2. To the Architect

**Agree:** one catalogue in git as the single source; "price after cashback only where a rate row exists"; no user data in Firestore; the claim-word blocklist in `catalog:check`.

**Push back:**
- **Remove the `audience: "women"` stack and the founder stacks.** The panel (Ishita, Kabir, Vikram) and the PM all reject them. Use tags that anyone can filter by.

**What I need:**
1. **Have the publish script write the web ₹/g index too.** It reads the same `products.csv` and `prices.csv` and writes a static HTML table to Firebase Hosting. The founder's one weekly price check would then feed the app, the web index, the Reddit post and the Telegram posts. This one change does more for the founder's hours than any GTM cut. **Assumption:** about 1 day of work for Claude. Please confirm.
2. **Confirm that `utm_source` and `utm_campaign` on a Play link appear in Firebase Analytics with no extra code**, so the creator code and channel tags work without App Links.
3. **The launch spike is smaller now.** The loud-launch day (one CashKaro push plus the 15-trainer window) should bring **1,000–3,000 installs** (**estimate**), not 5,000–10,000 in a week. You still need App Check on from the first public build (Skeptic A1). Someone could drain the read quota on purpose; the spike from our own users won't.

---

## 3. To the Android developer

**Agree:** CashKaro's organisation account if they agree to it in writing (see Skeptic C2 in section 5), the 20 MB budget, no cashback-guard, and asking for notification permission only when the user taps something that needs it.

**Your "Shopping vs Health & Fitness" trade-off:** I accept **Shopping**. Our installs come from links (CashKaro, the channel, trainers, the blog), not from browsing a Play category. Search terms like "protein offers" work in either category. Fewer health-policy questions is worth more than category browsing.

**Push back:**
- **Don't force Amazon and Flipkart into a Custom Tab** (panel #3). Aarav is logged into the Amazon app, not into Amazon in Chrome. A login wall inside a Custom Tab at the moment he's about to buy is a conversion killer. Decide per store: Custom Tab for web-only stores (MuscleBlaze, HealthKart, Nutrabay, Decathlon), and let the system choose for stores whose app orders track. Until #16 works, use the curated `webOnlyFallback` field.
- **Show the "stay in the browser" sheet for each of a user's first 3 click-outs to web-only stores** (panel #4), not once per store. It's cheap and it protects our Play rating.

**Question:** in the week-1 device test, can you also check what happens when the **CashKaro app** is installed (Skeptic R5)? If CashKaro's own app grabs the tracked link, our users land in a different app, and that is both a tracking problem and a confusing first impression.

---

## 4. To the User Panel

**Conceded, and changed in my plan:**
- **Vikram:** no stack page in the trainer pitch until it exists and pays (section 6.4). I also won't print gym-desk QR posters unless the gym owner agrees first.
- **Kabir:** the Reddit asset is the **dated table**, not the app's share card. "Clearest", never "best cashback". My affiliation goes in the first line of every post.
- **Aarav:** the gym-buddy invite becomes a quiet row in Profile (about ₹5 a friend moves nobody). Channel posts and creator scripts go out in Hindi from day 1; UI and listing stay English (section 6.6).
- **Ishita:** no "summer shred", no "toning", no body talk anywhere. March content becomes "summer sale" content about prices and labels only.
- **Neha:** not a launch user. She gets the sale-reminder push and nothing designed for her.
- **Sameer:** no same-day duplicate pushes from us and CashKaro (section 6.5).

**Push back:**
- **Aarav says he'd trust a few-days-old price more than typing his own.** The Skeptic says to cut stored prices from the MVP. Both are right about something, so I'm proposing a test instead of a debate. The founder checks prices weekly for the **web index and channel from December**. If he posts on time for 4 weeks in a row before launch, the app shows those dated prices at launch. If not, the app launches with the calculator only. The December routine is the Skeptic's "4 weeks on time" condition, run before launch instead of after.

**Question for the calls (please add):** "Has a deal post ever made you buy protein? Where did you see it?" If nobody says yes, the channel strategy is weaker than I think.

---

## 5. To the Skeptic: point by point

| # | Your point | My answer | Response |
|---|---|---|---|
| §1.5, E1 | Creators earn about 4x more on EarnKaro | **Concede** | EarnKaro's own page lists MuscleBlaze at a flat 3% ([EarnKaro](https://earnkaro.com/blog/muscleblaze-affiliate-program)), which confirms your maths (rates change). The real trade is "trainer earns ₹126" against "client saves about ₹294". Some trainers will take the second for client trust. Most won't. Trainers drop from "our distribution" to a 15-person pilot. Scaling it needs founder decision 2 (section 7) |
| E2 | `referral_user` unconfirmed | **Agree** | Already a hard dependency in `01-gtm.md`. Now part of Ask 3 |
| E3 | Rewarding signups invites fake signups | **Concede** | The trainer leaderboard counts confirmed orders only |
| §1.6, P3 | No sponsor, about 15 favours | **Concede, and it comes first** | Ask 1 is now one named CashKaro sponsor who owns the other four Asks. No sponsor by Fri 4 Dec means no CRM push in the plan. Content and the channel still go ahead (section 6.1) |
| P1 | Users are moved, not new | **Agree** | The 10% holdout is a **condition** for the CRM push, not a nice-to-have. No holdout, no push |
| P2 | Store-page banners lose orders | **Concede** | Dropped. CashKaro SEO help is limited to blog articles |
| P4 | EarnKaro conflict | **Agree** | The EarnKaro lead signs off on the trainer pilot (Ask 3) |
| §4 | Contradictions across plans | **Concede** | GTM now follows the PM's scope: no price-drop alerts, no stacks, no trainer pages, no App Links in the MVP. Screenshots and the review prompt are updated (section 6.6) |
| §4 | Featured placement against "no sponsored ranking" | **Concede** | Dropped |
| §4 | Hindi listing that opens an English app | **Concede** | English listing at launch. Hindi only in channel posts and creator content |
| F1 | "Real protein" / "cheapest genuine" | **Concede** | Both phrases are gone from every message (section 6.3) |
| F2 | ₹/g rewards labels that overstate protein | **Mitigate** | Every ₹/g figure in the app, the index, the cards and the posts says "per label claim". No "best value" or "cheapest" wording. The web index is sorted by category and name, with ₹/g as a column. The "pink tax" series compares numbers and never names a brand as bad |
| F3 | "Price after cashback" shown as a price | **Concede** | The share card and index show "₹4,199 + about ₹294 back (est., if not returned)", never one combined net price. Legal reviews the card (C5) |
| F4 | Prices go stale during sales | **Concede** | No price figures in any push, ever, in the MVP. Sale pushes say "sale has started" and nothing more. Channel posts give the time they were checked ("at 7:10 pm"), not just the date |
| F7 | "₹2,000 Cr+ paid" screenshot | **Agree** | Only with CashKaro's written sign-off, otherwise left out |
| F8 | Only announced sales | **Agree** | The sale calendar and the "Republic Day" content list only sales the store has announced. No countdowns (C5) |
| T3 | Founder hours don't add up | **Concede** | GTM goes from 6–8 (really 10+) to 4–5 hours a week (section 6.1). The user calls are the PM's G4 calls, not extra ones |
| T4 | The build runs through Christmas | **Concede** | No public launch over the holidays. The app's loud launch is tied to a sale, not a date (section 6.2) |
| §13 | Demand test before the app | **Agree, with one change** | Run it **in parallel** with the build, whatever the gate says, because it costs no API work. It is also our waitlist. Your pass mark stands: by Mon 21 Dec, 1,000 channel members and 300 clicks from the index to CashKaro store pages. If it fails, we rethink the message before using up CashKaro's CRM goodwill |
| C2 | CashKaro's Play account puts the main app at risk | **Mitigate** | I still prefer CashKaro's account (the developer name reassures Aarav and Sameer, panel). But that's CashKaro's risk to accept in writing. In parallel, in week 1, start a **separate organisation account** under a CashKaro company as a fallback. Some sources say it needs a D-U-N-S number, which can take up to 30 days. Google's help page only states the 12-tester rule for personal accounts; whether org accounts are exempt comes from secondary sources ([Google](https://support.google.com/googleplay/android-developer/answer/14151465), [Android Authority](https://www.androidauthority.com/google-play-app-testing-requirement-3510580)). That fallback could take weeks, so it has to start now, not after a "no" |
| C4 | Stack pages make the app itself the ad | **Agree** | No trainer pages in the MVP. When they return: "[Name] earns from purchases through this page" at the top, and "what I buy", never "what you should take" |
| C5 | Consumer law | **Agree** | Legal reviews 4 items before launch: the share card, the price-plus-cashback display, the push templates and the Play listing (part of Ask 5) |
| A2 | The launch spike breaks the free Firebase plan | **Mitigate** | Smaller spike (section 2, point 3), and the loud launch is a single day we choose. Architect: App Check from the first public build |
| A4 | Referral fraud through our signup path | **Agree** | Ask 3 includes: the referral bonus pays only after the new user's first confirmed order, and CashKaro confirms which fraud checks run on mini-app signups. If they can't confirm, there's no referral row in the app |
| A5 | Bonus abuse through returns | **Agree** | Bonuses are month 2 and follow CashKaro's normal return cancellation |
| R1 | No lock-in | **Concede; I don't plan to create lock-in** | The goal is the habit "open this before buying", not daily use. Measure it as the share of tracked orders where the app was opened in the 7 days before |
| R2 | Monthly buying cadence | **Concede** | D30 opens become a guardrail, not a goal. Retention is judged by **repeat tracked buyers**: the share of first-time tracked buyers who buy again through us within 60 days. **Estimate:** 20–30%. No benchmark found |
| R3 | Restock depends on users reporting purchases | **Concede** | Ask the tub-size question when the order shows as pending, not at click-out. Each reminder names the next announced sale, if one starts within 10 days (Aarav's point). If fewer than 20% answer, we drop it from GTM |
| R4 | First payout around day 60–90 | **Mitigate** | A **local** reminder on the "expected by" date from the orders API: "Your MuscleBlaze cashback was expected to confirm around today. Check its status." It runs on the phone and needs no CashKaro push integration. Until real payouts exist, the trust story is the tools plus honest pending dates |
| R5 | Cashback lost to brand apps | **Agree** | Android point above. "Missing-cashback claims per 100 tracked orders" is a GTM alarm too. Above 8, the loud launch pauses |
| Pre-mortem 2 | No CashKaro backing | **Agree** | Handled by Ask 1 and the content-first start |
| Pre-mortem 3 | Wrong price goes public | **Agree** | Prices with a time, no price pushes, and a 2-day freshness limit in sale weeks for anything we post |
| Pre-mortem 5 | Trainers go back to EarnKaro | **Concede** | Section 6.4 |

**Where I still disagree with you:**
- **"Cut share pages and App Links" is right. "Cut the share card" is not.** The image plus a tagged Play link needs no hosting, no App Links and no new vendor. Without it, the app spreads only through channels we have to keep feeding.
- **The demand test isn't only a fallback.** If the API gate passes, the channel and the index still need 4–6 weeks to grow before launch. Starting them only after a "no" wastes December.

---

## 6. Revised proposal

### 6.1 Content-first, starting Mon 30 Nov (no API needed)

| What | Owner | Founder hours |
|---|---|---|
| Telegram channel + WhatsApp Channel, 1 post a day from live CashKaro offers and dated price checks. Links go to CashKaro's normal store pages, never to a store's own link | Founder; **Ask** a CashKaro social person to share the posting | About 2 h/week |
| Web ₹/g index v1 on Firebase Hosting by Mon 14 Dec: the 30 products in the panel's mix, "per label claim", cashback shown separately, every price dated, generated by the publish script | Claude builds it; founder checks prices | About 1 h/week of review; the price check is already the Architect's Monday routine |
| 5 "how to check original [brand]" pages (ON, MuscleBlaze, HealthKart's own range, MuscleTech, a budget brand), linking only to the brand's own checks and the sellers the brand publishes | Claude drafts from the brand pages; founder approves | About 1 h, once |
| Add my 3 questions to the PM's G4 user calls | PM / founder | 0 extra |
| Hindi versions of channel posts | Claude drafts | 0–0.5 h |

**Total about 4–5 hours a week.** The 80-creator shortlist, the 20-asset content bank, the Hindi listing and the Reddit work before launch are all dropped.

**Demand-test pass mark (Mon 21 Dec):** 1,000 channel members and 300 clicks from the index to CashKaro store pages (Firebase Analytics on the web page). Pass or fail, the founder learns which message pulls before CashKaro's CRM goodwill is spent.

### 6.2 Launch: quiet first, loud at a sale

1. **Quiet launch:** go public on Play once it's approved, with no promotion. Channel members and beta users only.
2. **Loud launch:** one CashKaro push, the 15-trainer window and the Reddit table post happen only when **all three** are true:
   - At least 30 real orders from the quiet launch show as pending under the right store.
   - Missing-cashback claims are at or below 8 per 100 tracked orders. **Assumption:** early claims are a weak signal because of the claim lag; we also use device-test results.
   - A sale is 2–4 days away: the Republic Day sale (2025 and 2026 started 13–17 Jan; 2027 dates not announced), a brand-site sale, or the March season.
3. **Timeline if the API gate passes on Fri 4 Dec:** build 7 Dec–1 Jan, closed test over the holidays, Play submission about Mon 4 Jan, quiet launch about Mon 11 Jan, loud launch on the Republic Day sale if the three conditions hold. If the gate passes after about 18 Dec, January is lost: quiet launch when ready, and the loud launch moves to a March anchor. The channel keeps growing either way.

### 6.3 Message

- **Lead:** "Which store actually pays cashback on your brand." It's the panel's top feature, it's honest (0% shown as 0%), and nobody else shows it.
- **Support:** "₹ per gram on the label" and "how to check your tub with the brand's own check".
- **Tagline candidates for the G4 calls** (to replace "Real protein. Real price per gram."):
  1. "Know the price per gram. Know who pays you back."
  2. "Which store pays cashback on your protein?"
- **Banned words in all GTM copy:** real, genuine (as a promise), best, cheapest, guaranteed, lean, shred, tone, bulky, burn. They go into the Architect's `catalog:check` blocklist for push text too.
- In marketing we never single out a store for paying 0%. That stays as a fact in the app. In marketing it reads: "not every store pays cashback on every brand."

### 6.4 Trainers: a 15-person pilot, honest maths

- EarnKaro picks 15 trainers (Ask 3), at least 5 women, Hindi and English. If EarnKaro can't help, the founder recruits 10 directly.
- **What they get:** a Play link with their code (install credit in our Analytics only), the share card, the genuine-guide pages to send clients, and a one-page sheet with the honest numbers: "On a ₹4,200 MuscleBlaze tub, your EarnKaro link pays you about ₹126 and your client nothing. Through the app, your client gets about ₹294 back, and you get CashKaro's referral share only if they're new to CashKaro." Rates are snapshots and must be re-read on the day.
- **What they're not promised:** a stack page, a badge or earnings we can't confirm.
- **Measured on:** clients with a confirmed order, not signups.
- **Scale-up condition:** EarnKaro confirms creator credit on in-app orders, or founder decision 2 is a yes. Otherwise the pilot stays at 15 and trainers aren't a channel.

### 6.5 CashKaro base

- **Condition for any push:** a sponsor, a 10% holdout, and a rule that a user gets no push from us on a day CashKaro's CRM pushes the same sale to them. A shared sale calendar with CRM does this. Our sale pushes are topic-based, so we can't remove individual users from them.
- **Touchpoints:** 1 push + 1 email on the loud-launch day, 1 push before the next big sale. Blog articles only, no store-page banners.
- **Estimate:** 2,500–5,000 installs in 90 days (was 8,000–15,000).

### 6.6 Product-facing GTM items

| Item | Status |
|---|---|
| Share card (image + tagged Play link), "per label claim", cashback shown separately, date, small "powered by CashKaro" line | **MUST (smallest version)**. Hindi card only if the brand font covers Devanagari (Android §11); otherwise v1.1 |
| Sale-start reminders (sale calendar from Remote Config) | Keep (PM SHOULD), no price figures |
| Restock + sale reminder, asked when the order is pending | Keep (PM MUST), changed per R3 |
| "Expected by" local reminder | **New, small**: on the phone, wording above |
| "I got ₹X back" receipt card | Month 3, opt-in, exact amount from `/users/earnings` |
| Gym-buddy invite | A Profile row only, only if Ask 3 confirms the referral rules |
| Play listing | English only; **Shopping** category; title pattern `[Name]: Supplement Deals & Cashback`; short description draft: "Protein ₹/g, which store pays cashback on your brand, and how to check your tub" (79 characters) |
| Screenshots | 1) Where to buy [brand] with 0% rows; 2) ₹/g calculator; 3) how to check your tub; 4) earnings with "expected by" and the ₹250 bar; 5) the stay-in-browser explainer; 6) sale reminders. Real screens, each captioned "Rates on [date]; they change", refreshed monthly with the index |
| In-app review prompt | When an order first shows as tracked/pending (proof that tracking worked), or after a withdrawal. Never after a click-out, never with a reward (Android §7) |

### 6.7 Measurement and numbers (revised estimates, 90 days after the loud launch)

| Measure | Estimate |
|---|---|
| Installs | 7,000–14,000 (CashKaro 2,500–5,000; blog/index 1,500–4,000; channels 1,500–3,000; trainer pilot 300–600; share card on top, about +5–15%) |
| Users with a tracked order (cumulative) | 700–1,400 |
| Monthly Tracked Buyers at day 90 | 600–1,200 (the PM's 1,200 is my stretch case) |
| New-to-CashKaro share of signups | 30–45% |
| Repeat tracked buyers within 60 days | 20–30% of first-time buyers |
| K-factor | 0.05–0.15 |

**Experiments: at most 4 in 90 days, not 2–3 a week.** At 7,000–14,000 installs, a two-way test needing about 1,000 users per variant uses up 2,000 users. In order:
1. The lead message on the first screen ("which store pays on your brand" vs "₹ per gram").
2. Login timing (already a Remote Config flag).
3. Stay-in-browser sheet: first 3 times vs once per store, judged on missing-cashback claims.
4. Share card with vs without the cashback line, judged on shares.

Dropped: the "city" variant on the share card (we don't collect location), Deal Drop timing and Hindi pushes (too little traffic to read).

**Added to the PM's kill rule:** at day 90, if the holdout shows no extra fitness orders **and** new-to-CashKaro users are under 20% of signups, stop CashKaro CRM pushes to this app, whatever the MTB number is. At that point we would only be moving CashKaro's own buyers around.

### 6.8 The 5 Asks (one sponsor owns all of them)

| # | Ask | Team | Needed by | If no |
|---|---|---|---|---|
| 1 | A named sponsor, the success metric (incremental fitness orders vs a 10% holdout) and the kill rule, in writing | CashKaro leadership | Fri 4 Dec | No CRM push. Content + channel + quiet launch only |
| 2 | Fitness segment; 1 push + 1 email at the loud launch, 1 push before the next sale; 10% holdout; shared sale calendar for no duplicate pushes | CRM | 2 weeks before the loud launch | Launch on the channel, blog and trainers only; halve the install estimate |
| 3 | (a) What `referral_user` expects, payout only after a confirmed first order, fraud checks on mini-app signups; (b) can a creator code on install earn a share of in-app orders through EarnKaro; (c) EarnKaro sign-off and 15 trainers | API team + EarnKaro | Fri 18 Dec | No referral row; trainers stay a pilot |
| 4 | Host the ₹/g index and the verify pages on the CashKaro blog, updated in place every month | SEO | Fri 18 Dec | Keep them on Firebase Hosting (slower to rank) |
| 5 | Legal review of the share card, the price-plus-cashback display, push templates and the Play listing; sign-off on the "₹2,000 Cr" claim and on naming stores in the listing | Legal | Before Play submission | Leave out the claim and store names; delay submission until reviewed |

Dropped: store-page banners, the featured placement, launch rate boosts (month 2) and per-click order visibility (the PM's G3 source tag covers it). The Play account Ask stays with the Android developer.

### 6.9 What I'm insisting on

1. **Content and the channel start Mon 30 Nov**, whatever the API gate says.
2. **The smallest share card is MUST.**
3. **The holdout is a condition for any CashKaro push.**
4. **No price figure in any push, and no netted "price after cashback" anywhere in marketing.**
5. **The loud launch waits for proof that tracking works**, even if that means missing the Republic Day sale.

---

## 7. Decisions only the founder can make

1. **Start the public channel and the web index now, before the API gate?**
   **My recommendation: yes.** It costs about 4–5 hours a week and no API work. It's the Skeptic's demand test and our waitlist. It also tests whether the founder can keep up the weekly price routine, which decides whether the app shows stored prices at launch. The risk: a public channel exists before the app might, so it has to stand on its own as "Supplement deals by [brand], powered by CashKaro".

2. **Make one exception to "no paid budget": a capped bounty for trainers, funded by CashKaro?**
   An example only: ₹50 per new-to-CashKaro user whose first order **confirms**, capped at ₹30,000 for 90 days (600 users). CashKaro finance sets the real numbers. **I don't know** CashKaro's commission on fitness stores, so I can't say whether this pays back. **My recommendation: ask for it, as a pilot tied to the holdout metric.** Without it, trainers stay a 15-person pilot, and the plan relies on CashKaro's push and the blog.

3. **If the January window is missed, wait for a sale or launch loudly on whatever date is ready?**
   **My recommendation: launch quietly the moment Play approves, and save the loud launch (CashKaro push + trainers + Reddit) for the next sale with tracking proven** (section 6.2). The loud launch can only happen about once. Using it with no sale to point at, or before we know tracking works, risks the 1-star "cashback not tracked" reviews in the Skeptic's pre-mortem 4.

---

Sources checked for this memo:
- [EarnKaro: MuscleBlaze affiliate program (flat 3%, rates change)](https://earnkaro.com/blog/muscleblaze-affiliate-program)
- [Google Play Console Help: testing requirements for new personal developer accounts](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Android Authority: Google Play app testing requirement](https://www.androidauthority.com/google-play-app-testing-requirement-3510580)
