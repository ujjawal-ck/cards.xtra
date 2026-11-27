# 02 — Skeptic / Red Team: why this plan fails, unless...

Role: Skeptic / Red Team. Written 27 Nov 2026. I attack `00-research-and-personas.md`, `01-pm.md`, `01-gtm.md`, `01-architect.md` and `01-android.md`.

**Verdict: NOT READY TO BUILD. The plan is NOT GREEN-LIT as written.** The research is good and the PM is honest about the data. But the five files describe three different products. The plan depends on about 15 favours from at least 8 CashKaro teams, and none of them is confirmed. The 4-week schedule assumes the CashKaro API team will fix in 3 days something that has been broken and unanswered for 18+ days. My recommendation: shrink the MVP (section 13), make week 1 a real go/no-go, and test demand without an app before writing UI code.

Labels: **Evidence** means something I checked in this repo or in the war-room files. **Assumption** means my judgement, not checked. **Verify** means a legal or policy fact I believe is right but have not confirmed from the primary source. I am not a lawyer.

Severity: **Blocker** = launch can't or shouldn't happen until it's fixed. **Major** = likely to make the app fail its day-90 targets. **Minor** = worth fixing, won't sink us alone.

---

## 1. My positions (short version)

1. **No data, no product, and the "Day 3" deadline is fiction.** Production returns 0 stores, the store page returns 400, and the tracking host is empty. These were all reported to CashKaro on 9 Nov (`docs/production-readiness.md`) and are still open in the docs today. The plan's week-1 gate assumes CashKaro answers in 3 days. On the record so far they have taken more than 18 days and haven't answered.
2. **Even if the store list comes back, "price after cashback" stays broken without the store page (#16).** The list endpoint (#14) only gives a headline "Upto 9%". The rate rows that say "0% on other brands" come from #16, which returns 400. For Nutrabay and Amazon, a headline rate is a misleading rate.
3. **The tagline "Real protein. Real price per gram" makes a claim we can't back up.** Price per gram uses the label's protein figure. The study our own research cites found about 70% of tested products had less protein than the label said. A "cheapest per gram" ranking rewards the labels that overstate protein the most.
4. **The four role plans contradict each other on scope.** The PM cut price-drop alerts and the stack builder. The Architect, Android and GTM plans build both, launch with them, and put them in the Play screenshots. Whatever fits in 4 weeks, it isn't the union of these plans.
5. **Creators lose money by using us.** On a ₹4,200 MuscleBlaze order, a trainer's EarnKaro link pays him about ₹126. CashKaro's 10% referral pays him about ₹29, only for clients who are new to CashKaro, and only about 2 months later. "Trainers are our distribution" is a plan without a reason for trainers to join.
6. **The biggest risk isn't technical. It's CashKaro itself.** The plan needs CashKaro's Play account, CRM pushes, SEO pages, EarnKaro creators, partnerships, legal, brand sign-off and API work. All of that goes to an app that mostly moves CashKaro's own users into a second CashKaro app. Without a named CashKaro sponsor and a written success metric, the internal answer will be "not this quarter".
7. **A deals app with a 30–60 day purchase cycle and no lock-in won't retain users by itself.** The user's cashback lives in their CashKaro account, so they can uninstall us and lose nothing. The D30 target of 15–20% needs proof, not assumption.

---

## 2. What I actually checked

| Claim in the plans | What I found | Verdict |
|---|---|---|
| Prod store list returns 0 stores; store page returns 400 | `docs/api-reference.md` #14 and #16; `docs/production-readiness.md` §1 (probed 9 Nov) | **Confirmed.** Open since 9 Nov |
| CK tracking host is empty on prod | `src/config/env.ts`: prod `trackingHost: process.env.EXPO_PUBLIC_CK_TRACKING_HOST ?? ''`; decision D13 "preferred end state" | **Confirmed** |
| No account-deletion API | `docs/api-reference.md` ("There is no delete-account API"); `production-readiness.md` §4; memory note of 24 Nov | **Confirmed.** This is a Play blocker (section 7) |
| Root `tsconfig.json` would typecheck `mini-apps/` | `tsconfig.json` excludes only `node_modules`, `stories`, `.storybook` | **Confirmed.** The architect's day-1 fix is right |
| `useTrackedClickout` is unused | Only its own file references it | **Confirmed** |
| Guests can open an unattributed link | `useClickOut.tsx` `onContinue` → `launch(target)` with no user id | **Confirmed.** By design (D12), but it caps the "attributed click-out" KPI |
| After logging in from the click-out sheet, the user must tap again | `useClickOut.tsx` line 98–99: `onLogin` clears `pending.current` before navigating | **Confirmed.** A small conversion leak at the money moment |
| `/refreshtoken` ignores a rotated refresh token (api-reference risk #2) | `src/api/http/tokenManager.ts` keeps `res.refreshToken \|\| current.refreshToken` | **Already fixed in code.** `api-reference.md` is stale on this point. Copy the code, not the doc |
| Signup sends real device and IP data | `docs/auth-and-secrets.md` lines 42–46: `imei_number`/`advertising_id` = random per-install id, lat/long `0.0`, IP from ipify with fallback `0.0.0.0` | **Weak fraud signal** (section 10) |
| API keys are safe | `api-reference.md` risk #9: all keys ship in the app bundle (`EXPO_PUBLIC_*`) | **Not safe.** A second app with the same key doubles the exposure |
| A `cashkaro.com` link may open the CashKaro app instead of the browser | `modules/cashback-guard/README.md` lines 55–58 | **Confirmed in our own docs.** Not considered in the click-out plan |
| Cards.xtra proves the team can ship in 4 weeks | First commit 3 Nov is "Import Cards.xtra mini app from team KT", an inherited codebase. It has not shipped to Play (Android file §1). Its own CK asks are still open | **It proves the opposite.** An inherited, mostly built app has not reached Play in 24 days |
| Nightly API contract CI runs a prod category | `.github/workflows/api-contract.yml` uses `category: ck-white-labels` on prod | **An unexplored lead.** None of the plans mention it. Probe it on day 1: does it return stores? |

---

## 3. Data reality (the API can't feed this product today)

| # | Issue | Severity | Evidence | What must be true to resolve it |
|---|---|---|---|---|
| D1 | **No fitness stores on production.** Every category path returns 0 stores for the mini-app key | **Blocker** | `production-readiness.md` §1; `api-reference.md` #14 | CashKaro maps at least MuscleBlaze, HealthKart, Nutrabay, Hyugalife, Decathlon, Amazon, Flipkart to the mini-app key, and a read-only probe on prod returns them with rates. **Written date from the CK API team before any UI work.** |
| D2 | **Store page (#16) returns 400.** That one endpoint carries rate rows, `app_tracking_enabled_android`, `expected_confirmation_days`, coupons and `cashback_url` | **Blocker** | `api-reference.md` #16: "400 code 10001 on production" | #16 works on prod for the same stores. Without it the store page, the web-only flag, "price after cashback" and the tracked link all fail. |
| D3 | **No attributed link.** The tracked URL comes from #16's `cashback_url` or from `CK.trackingHost`. Both are missing on prod | **Blocker** | `env.ts`; D13; PM gate G1 | A real logged-in click shows up in `/users/missingcashback/exitclickdates/<store>` the same day (the check described in `production-readiness.md` §2). |
| D4 | **Headline rates mislead.** Nutrabay "Up to 9%" is 0% on ON; Amazon's 2.5% covers only Health & Personal Care and sports isn't named; Decathlon is ₹4 for existing users | **Major** | Research §3 | Rate rows from #16 must be present for any store before we show a "price after cashback" or rank stores for a brand. Otherwise show only "See rates on store". The PM's G2 fallback (show the store without a rate) is right. The Architect's plan is right to require a rate row. |
| D5 | **The brand-to-rate-row mapping breaks silently.** "Where to buy ON" and "price after cashback" need a hand-kept link from each product to a CK rate row (`ckRateRowId`). If CashKaro rewords or renumbers rate rows, the link quietly points at the wrong rate or none | **Major** | Architect §5.1 | `catalog:check` (or a weekly probe) checks that every referenced rate row still exists. If it's gone, hide the estimate. Ask CK whether rate-row ids are stable. |
| D6 | **We can't trust the API's own flags.** CashKaro's public pages contradict themselves ("Flat 3%" above "7% on all orders"; "web only" next to "app orders eligible") | **Major** | Research §3 | Before launch, compare the API values with the store's real terms for the top 8 stores. Record the result in `decision.md`. Where they conflict, show the more cautious one. |
| D7 | **No product prices, ever, from this API.** The whole ₹/g pillar rests on one person checking prices by hand | **Major** | Every file agrees | Section 5. Make the bring-your-own-price calculator the core feature and stored prices the extra, not the other way round. |
| D8 | **Two mini-apps, one key, one category tree.** Cards.xtra and this app would share the mini-app key and its category tree. CashKaro can't tell their clicks apart, and the "fitness" filter has to live somewhere | **Major** | PM G3; Android §12; Architect §7 | A separate API key or source tag for the fitness app (also fixes key risk A6). If refused, the north-star metric can't be measured (PM says so too). |

**What breaks if D1–D3 aren't fixed by 4 Dec:** everything that earns money. The calculator and the genuine guide still work, but they're a content site, not a cashback app. The honest fallback is to launch them as web content on CashKaro's blog (section 13), not as a Play Store app with "See rate on store" on every tile.

---

## 4. The plans contradict each other

Not a coding problem, but it will eat week 1 if nobody decides. Every row needs a single owner's decision before code starts.

| Topic | PM | Architect | Android | GTM | Severity |
|---|---|---|---|---|---|
| Price-drop alerts | **Cut** to LATER (no price feed) | Builds in week 3 (FCM topics + laptop script) | **MVP**, with Cloud Functions on Blaze | Loop 4; Play screenshot 4; review prompt "after first price alert" | **Major** |
| Stack builder / trainer stacks | **Cut** to LATER (health-claim risk) | 5 stacks in week 3 | `/stack/<id>` deep links | Loop 2 is built on it; screenshot 3 | **Major** |
| Stored weekly prices | **SHOULD** (only if the founder commits) | **Never cut** | — | "A GTM requirement, not a nice-to-have" | **Major** |
| How Firestore is read | — | Native `@react-native-firebase/firestore`, offline cache | REST over HTTPS, no native SDK (size) | — | Minor (but offline caching only comes with the native SDK) |
| Who writes curated data | — | CSV in git → laptop script with a service-account key; **no** Cloud Functions; free Spark plan | Founder edits in the Firebase console; Cloud Functions; **Blaze** plan | — | **Major** (cost, security, founder workflow) |
| Click-out opener | `useClickOut`, browser | `Linking.openURL`, Custom Tab only if the test fails | Always a Chrome Custom Tab | — | Minor |
| Package id (permanent) | — | `in.cashkaro.<brand>` | `com.cashkaro.<brand>` | — | Minor, but **permanent** |
| Launch timing | Week 4: internal test with 20 staff, Play listing | — | Submit for review end of week 3; staged rollout in week 4 | Closed beta 26 Dec–4 Jan with 150–300 users; public 4 Jan | **Major** |
| Sponsored placement | "No sponsored ordering" | — | — | Asks Hyugalife for "featured placement" (§8), against its own "What we don't do" | **Major** (trust) |
| Hindi | LATER (over 30% Hindi locale) | — | Strings in one place | Hindi Play listing and half the content in Hindi at launch | Minor (a Hindi listing that opens an English app loses Aarav anyway) |

**Resolution:** the founder picks the PM's scope (it's the only one built on data we have). The other plans then delete what the PM cut, including from the GTM screenshots, loops and review-prompt timing.

---

## 5. "No fake data" vs. price compare and the genuine checker

| # | Issue | Severity | Evidence | What must be true |
|---|---|---|---|---|
| F1 | **"Real protein" is an unsupported claim.** The tagline, and GTM's "cheapest genuine protein" hook, promise authenticity we can't check. We only route people to the brand's own check | **Major** | PM §1 tagline; research §5 ("never a verdict") | Drop "Real" from any line that sounds like a guarantee. "Price per gram, cashback on top, and how to check your tub" is honest. |
| F2 | **₹/g is per *label* gram, and labels overstate.** About 70% of 36 tested products had less protein than labelled. Ranking "cheapest ₹/g" rewards the labels that overstate most, which may be the very budget products Aarav buys | **Major** | Research §5 (*Medicine* study, PMC link) | Every ₹/g figure says "per label claim". No "best value" badge or ranking language. Default sort is by name or store, with ₹/g as a column the user sorts. (**Assumption:** a neutral layout lowers legal risk. Verify with legal.) |
| F3 | **"Price after cashback" is conditional money shown as a price.** Cashback is cancelled on returns, arrives 45–60 days later, can only be withdrawn above ₹250, excludes MB Cash, HK Cash and wallet payments, and on Amazon may be voucher-only "rewards" | **Major** | Research §3, §2 Q2; PM Q6 | Show it as "₹4,199 + about ₹294 back (est., confirms in about 45 days if not returned)", never as a single netted "effective price". The GTM share card must follow the same rule. |
| F4 | **Hand-checked prices go stale exactly when they matter.** During Republic Day or brand sales, prices change within hours. A push saying "₹3,449, price checked today" can be wrong by the time it's tapped. Prices also differ by flavour and pack, and some only apply with a coupon | **Major** | Architect §8.2; Android §9 | During sale windows, price alerts send "sale started at X" with no figure. Store prices with a time, not just a date. Note the flavour. Never send a price push older than 6 hours (**assumption** on the number). |
| F5 | **The "authorised sellers" list is a liability if we compile it.** If we list a marketplace as "authorised for ON" and the user gets a fake from a third-party seller there, we vouched for it | **Major** | PM MUST "Is it genuine?"; research §5 | Only list sellers the **brand itself** publishes, with the source link and the date we checked. If the brand publishes no list, say so. |
| F6 | **The "suspiciously cheap" warning compares against our own possibly stale price** | Minor | Architect §5.1 | Only show it when our reference price is under 7 days old. Word it about the price, never about the seller. |
| F7 | **The Play screenshot "₹2,000 Cr+ paid to users"** comes from a press article | Minor | GTM §6 | Use it only with CashKaro's written sign-off and the source. |
| F8 | **Sale calendar.** Future sale dates are usually not announced until days before | Minor | PM SHOULD; GTM §3c | List only announced sales. Never "expected" dates. |

What's genuinely safe under the no-fake-data rule: the bring-your-own-price calculator (the user's own number with our label facts), the brand-verification guide (linking to the brand's own check), and live API rates and rate rows once #16 works. Build the product around those three.

---

## 6. Four weeks with a no-code founder plus Claude

| # | Issue | Severity | Evidence | What must be true |
|---|---|---|---|---|
| T1 | **The dependency doesn't move at our speed.** The gate (Day 3–5) needs CashKaro to fix three things that have been open since 9 Nov | **Blocker** | `production-readiness.md` dated 9 Nov; still open on 27 Nov | A named CK API engineer and a committed date. If no date by 4 Dec, the 4-week clock hasn't started. Say so honestly. |
| T2 | **Code volume is fine. Everything around the code is the problem.** Claude can copy auth, the HTTP client, earnings, withdraw and click-out in days. The calendar time goes to Play account setup, Firebase projects, EAS, signing, App Links fingerprints, data-safety forms, legal copy review, a privacy policy and the account-deletion process. Each needs a human with CashKaro admin access | **Major** | Android §2, §7, §13; Architect §7 | Week 1 list of "accounts and access" with an owner each. Nothing in it is Claude's to do. |
| T3 | **The founder's hours don't add up.** See the table below | **Major** | All files | Cut GTM pre-launch work to the Telegram channel plus 10 user calls. Push creator recruiting after launch. |
| T4 | **The build runs through Christmas.** Week 4 (21–25 Dec) is beta, Play review and CashKaro teams on leave | **Major** | GTM §3a | Plan for a mid-January public launch. The Republic Day sale can be the launch, not the second wave. |
| T5 | **Cards.xtra is still unshipped and shares the founder.** Two unshipped apps from one founder means two half-finished apps | **Major** | Android §1 "Cards.xtra has not shipped to Play yet" | Decide in writing what pauses on Cards.xtra during these 4 weeks. |
| T6 | **Copying missing cashback (15 screens) in week 4** is the riskiest copy of the lot. It's the flow with the most backend branches (groups A–D, tickets, uploads) | Minor | Architect §10 week 4 | Agree now: launch with a link to CashKaro's own claim page. Add the in-app flow in v1.1. |

**Founder hours, weeks 1–4 (estimates from the plans' own numbers):**

| Task | Source | Hours/week |
|---|---|---|
| Brand identity, logo, tokens, share card, screen review | PM, Architect wk 2 | 10–15 |
| Catalog (30 products), 10–15 genuine guides, 5 stacks, weekly prices | Architect §5, wk 3 | 3–5 (wk 1 and 3), then 1–2 a week ongoing |
| 10–15 user calls | Research Q6 | 4–6 (week 1–2) |
| Chasing about 15 asks across 8+ CK teams | PM §9, GTM §10, Architect, Android §14 | 4–8 |
| GTM: Telegram/WhatsApp posts daily, 80-creator shortlist, 20 assets, Hindi listing, Reddit | GTM §3a ("6–8 h") | 6–8, realistically 10+ |
| Device testing each build (about 30 min × 2–3 builds a week) | Architect §9 | 1.5–2 |
| Play Console, Firebase, EAS, data-safety and legal forms | Android §13 | 3–5 |
| **Total** | | **About 35–50 hours a week**, before any Cards.xtra work |

---

## 7. Compliance (Play, FSSAI, ASCI, consumer law)

| # | Issue | Severity | Evidence | What must be true |
|---|---|---|---|---|
| C1 | **No account-deletion path.** Play requires apps that create accounts to offer deletion in the app and through a web link. Login creates a CashKaro account, and no deletion API exists | **Blocker** | `api-reference.md`; memory note 24 Nov; Android §7 | CashKaro provides a real web deletion request page (or a support-email process Play accepts) before submitting. No fake "Delete account" screen (memory note: those flows are placeholders and must not be copied). |
| C2 | **Publishing from CashKaro's Play account puts the main CashKaro app at risk.** A policy strike on a side app (health claim, misleading pricing, impersonation) affects the developer account that also holds CashKaro's main app. Google can act against a whole developer account (**Verify**: exact enforcement policy) | **Blocker (political)** | Android §1, GTM §3a, Architect §1 all assume the org account | CashKaro's Play account owner and legal agree in writing. Otherwise a separate organisation account, which then also needs the 12-tester, 14-day closed test check (**Verify**: Google says this applies to personal accounts created after Nov 2023; confirm it doesn't apply to a new org account). |
| C3 | **Play's "unapproved substances" rules.** Play restricts apps that promote some supplements, such as ephedra-type or DMAA-type ingredients and steroid-like products (**Verify** the current policy text) | **Major** | Not mentioned in any plan | The curated catalog excludes fat burners, "test boosters", SARMs and any pre-workout with banned stimulants. Add the category to `catalog:check`. |
| C4 | **ASCI: the app itself becomes advertising.** A trainer's "stack page" inside our app is a paid endorsement shown by us. ASCI wants upfront disclosure, and a stated qualification when giving health or nutrition advice. A gym certificate is not a nutrition qualification (**Assumption**) | **Major** | Research §6; GTM loop 2 | Every creator page shows "Vikram earns from purchases through this page" at the top. A stack must be "what I buy", never "what you should take". Or keep stack pages out (the PM already cut them). |
| C5 | **Consumer law, not just ASCI.** The CCPA's 2022 guidelines on misleading ads and endorsements, and its 2023 dark-patterns guidelines, carry legal penalties, unlike ASCI's self-regulation (**Verify** the penalty amounts and scope). "Price after cashback" netting (F3) and countdown banners are the likely triggers | **Major** | GTM §3c "Republic Day sale tracker"; Remote Config `announcement` | Legal reviews these 4 things before launch: the share card, the price-after-cashback display, push copy templates and the Play listing. |
| C6 | **FSSAI: are we an "e-commerce food business"?** **Assumption:** an affiliate app that never handles the sale isn't, but nobody in the plans checked | Minor (until checked) | Research §6 | One-line written opinion from CashKaro legal. Never copy brand marketing text into the catalog, only numbers from the label, because copying brand text repeats their claims. |
| C7 | **Brand logos and names.** ON is not a CashKaro store, so its logo doesn't come from the CK API. Using brand logos in the catalog, guides or screenshots needs permission | Minor | Android §7 | Brand names as text only. Logos only for stores, and only from the API. |
| C8 | **The "Karo" name and trademark.** "GainKaro" needs a CashKaro brand sign-off and an IP India search. The package id is permanent once uploaded | Minor | PM §2 | Name decided and searched before the first Play upload (Android §2 already says so). |
| C9 | **DPDP Act 2023 and its Rules** are phasing in (**Verify** the dates). The app collects phone, name, email and UPI id, which go to CashKaro | Minor | Android data-safety table | The privacy policy names CashKaro as the data owner and is written or approved by CashKaro, not drafted by Claude alone. |

---

## 8. Cannibalising CashKaro, and internal politics

| # | Issue | Severity | Evidence | What must be true |
|---|---|---|---|---|
| P1 | **Most early users are moved, not new.** GTM's own estimate: 50–70% of month-1 installs are existing CashKaro users. Their fitness orders would have earned CashKaro the same commission anyway. CashKaro spends CRM pushes and gets nothing new | **Major** | GTM §1.4, §4 | The 10% holdout (GTM Ask 3) is agreed **before** launch, and "incremental fitness orders vs holdout" is the metric CashKaro judges us on. |
| P2 | **Banners on CashKaro's own fitness store pages may lose orders.** The user on cashkaro.com/stores/muscleblaze is one tap from a tracked order. Sending them to "install an app first" adds an install step at the most valuable moment | **Major** | GTM §4 "highest intent", §7 SEO Ask 1 | Run that banner only as an A/B test with a holdout, or don't run it. Never on the "Activate cashback" button area. |
| P3 | **Asking about 8 teams for favours with no sponsor.** CRM, SEO, EarnKaro, partnerships, legal, brand, analytics and the API team are each measured on their own goals. A side app from a designer is nobody's goal | **Blocker (political)** | PM §9 (8 asks), GTM §10 (9 asks), Android §14 (7), Architect (about 6). About 15 once duplicates are removed | One named CashKaro leader sponsors the app in writing, with a success metric, CRM slots and the kill rule (PM §8) agreed before build. |
| P4 | **EarnKaro conflict.** Moving trainers from EarnKaro links (which earn CashKaro's group a commission share) to CashKaro referral codes changes who earns what inside the same company | Minor | Section 9 | The EarnKaro lead signs off on the creator plan. |

---

## 9. Creator economics (the trainer loop doesn't pay)

**Worked example** (rates are research snapshots; **assumption** that they hold):

| | EarnKaro link (what trainers already use) | Our app + CashKaro 10% referral |
|---|---|---|
| Client buys a MuscleBlaze 2 kg tub at ₹4,200 | Trainer earns 3% = **₹126** | Client earns 7% = ₹294. Trainer earns 10% of that = **₹29.40** |
| Who counts | Any buyer, every order | Only clients who are **new to CashKaro** and sign up with the trainer's code |
| When the trainer is paid | EarnKaro's cycle | After confirmation (about 45 days plus the return window) |
| 20 clients × 1 order a month | **₹2,520 / month** | **₹588 / month at best** |

So a rational trainer earns about 4x more by staying on EarnKaro. The plan's other incentives ("Founding Trainer" badge, stack page, early access) cost nothing and are probably worth about as much to trainers. The research says the same: "Commissions on the big protein brands are thin."

| # | Issue | Severity | What must be true |
|---|---|---|---|
| E1 | The trainer loop has no economic engine | **Major** | Either (a) EarnKaro credits the creator on in-app purchases (Android §4 says that needs CK backend work), or (b) CashKaro funds a flat bounty, for example ₹X per new user's **first confirmed** order. "No paid budget" rules out (b), so the decision has to change or the loop goes. |
| E2 | `referral_user` in `/signupV1` is unconfirmed; Cards.xtra sends `null` | **Major** | CK API team confirms the field, its value format, and that referral credit works for mini-app signups. Until then, Loops 2 and 3 are fiction. GTM says so too ("drop this loop rather than fake it"). |
| E3 | Rewarding trainers by signups (GTM's private leaderboard) invites fake signups | Minor | Rank and reward only on confirmed orders. |

---

## 10. Firebase cost, abuse and fraud

| # | Issue | Severity | Evidence | What must be true |
|---|---|---|---|---|
| A1 | **Anyone can drain the free Firestore quota.** A public, read-only catalog doc can be fetched in a loop by anyone. On the free plan, 50,000 reads a day are gone in minutes, and the catalog fails for every user until the quota resets (**Verify** reset behaviour). On Blaze there is no hard spending cap, only budget alerts | **Major** | Architect §5.2 (App Check only in week 4); Android §3 (REST reads) | App Check enforced from the first public build. Better: ship the catalog **inside Remote Config** (free, cached on the phone; **Verify** the size limits fit about 30 products) or bundle a snapshot in the app and use Firestore only for updates. |
| A2 | **The launch spike alone may exceed the free plan.** Architect: about 2 reads per app open. GTM launch week: 5,000–10,000 installs. 10,000 users × 3 opens × 2 reads = 60,000 reads in one day | **Major** | Architect §5.2; GTM §3b | Decide Spark or Blaze in week 1. If Blaze: a named CashKaro billing owner (Android Q6) plus a budget alert. |
| A3 | **A service-account key on the founder's laptop** can write the whole catalog and send push to every topic. If that laptop is lost or compromised, an attacker can push "fake protein" alerts to every subscriber | **Major** | Architect §5.2, §1.6 | The key lives in a password manager, not as a loose file. It can only write `catalog_*` and send to `pd_*`/`sale_*` topics. Rotate it if the laptop changes. Or use the Firebase console for sends (Android's approach) with 2-step verification on the Google account. |
| A4 | **Referral and signup fraud runs through our signup path.** `device_info` holds placeholders, and the signup IP falls back to `0.0.0.0`. If CashKaro's fraud checks use device id or IP, our signups are blind spots. Reinstalling makes a new "device". Cheap SIMs make new numbers. A ₹30–60 signup bonus plus 10% lifetime is worth farming | **Major** | `auth-and-secrets.md` lines 42–46; GTM loop 3 | CashKaro confirms which fraud checks run on mini-app signups. The referral bonus pays only after the referee's first **confirmed** order. Send the real IP from the server side (the doc already proposes this). |
| A5 | **Store launch bonuses invite order-and-return abuse** | Minor | GTM §8 | CashKaro's normal cancellation on returns covers it. Confirm that bonuses follow the same rule. |
| A6 | **The CashKaro API key is in the app bundle.** A second public app embedding the same key means one leak breaks both apps. If CashKaro rotates the key because of abuse, Cards.xtra and the fitness app die together | **Major** | `api-reference.md` risk #9; `env.ts` header comment | A separate key per app (it also gives us the source tag, D8). |

---

## 11. Retention of a deals-only app

| # | Issue | Severity | Evidence | What must be true |
|---|---|---|---|---|
| R1 | **No lock-in.** Earnings live in the user's CashKaro account, so the CashKaro app shows and withdraws them too. Uninstalling us costs the user nothing | **Major** | Same CK backend (founder decision) | Retention has to come from the tools, so make them good enough that Kabir opens the app before every purchase. Test this in week-1 calls: "Would you open this before buying, rather than the brand app?" |
| R2 | **Natural cadence is monthly at best.** Kabir buys every month, Aarav every 1–2 months, Neha a few times a year. A 15–20% D30 target means most users opening the app with nothing to buy | **Major** | Research §8 | Set D30 targets per persona. Judge retention on "opened within 7 days before a tracked order", not daily or monthly opens. |
| R3 | **The restock reminder relies on the user reporting a purchase.** The orders API gives store and amount, not product (Android §10). The user has to answer "how big was the tub?" right after a click-out, before they've even bought | **Major** | Architect §8.2; Android §10 | Ask after the order shows as pending in the orders list, not at click-out. Measure answer rate. If it's under 20%, the loop isn't real (**assumption** on the threshold). |
| R4 | **The first payout lands around day 60–90**, the period that decides whether the app survives. Until then the strongest proof ("I got paid") doesn't exist | **Major** | GTM §1.8, PM §3 | The "expected by" date on every pending order (already planned). A push when cashback confirms, which needs CashKaro to send to our Firebase project (Android §9, still a question). |
| R5 | **Cashback lost to brand apps.** On Kabir's phone, the tracked link may open the MuscleBlaze app instead of the website, and the order earns nothing. Our own docs say a `cashkaro.com` tracker link can open the CashKaro app instead, a hop nobody has tested | **Major** | Android §5; `cashback-guard/README.md` | Device test in week 1 (not week 2) with the MuscleBlaze, HealthKart, Nutrabay, Decathlon **and CashKaro** apps installed. If Custom Tabs can't hold the user, the web-only warning becomes a full screen, and missing-cashback claims per 100 orders is the alarm metric. |

---

## 12. Single points of failure

| Single point | If it fails | Severity | Mitigation |
|---|---|---|---|
| **CashKaro mini-app API team** (store mapping, #16, tracking host, key, referral field) | No product | **Blocker** | Written dates in week 1; the demand test (section 13) doesn't need them |
| **The founder** (designer, data curator, GTM, CashKaro go-between, only device tester, console admin) | Everything slows at once; prices go stale first | **Major** | Cut scope (section 13); a second weekly price checker (a CashKaro intern?) or drop stored prices |
| **CashKaro's Play developer account** | Rejection or strike hits the main CashKaro app too | **Major** | C2 |
| **One API key shared with Cards.xtra** | Rotation or abuse kills both apps | **Major** | A6 |
| **Founder's laptop** (service-account key, publish script, CSVs) | Can't update prices or alerts; or a misuse risk | Major | Git holds the CSVs; key in a password manager; a second machine set up |
| **One reference phone** | Device-specific breakage (Xiaomi/Vivo background limits) goes unseen | Minor | Play pre-launch report plus 3 tester phones from different brands |
| **EarnKaro team** for creator recruiting | No trainers at launch | Major | Founder recruits 10 trainers directly. Accept the small number |
| **Claude** (all code, no second engineer) | Mistakes nobody reviews | Major | CI checks (typecheck, tests, catalog check, no-hex scan); a CashKaro engineer reviews the click-out and auth code before launch |

---

## 13. What would get this to green: a smaller, provable plan

**Before writing UI code (week 1, by Fri 4 Dec):**
1. **CashKaro sponsor in writing:** a named leader; the success metric (incremental fitness orders vs a 10% holdout); CRM slots; the PM's kill rule.
2. **API proof:** a read-only probe on prod returns fitness stores with rates, #16 works for at least 4 of them, and one real logged-in click appears in exit clicks. Probe `ck-white-labels` on day 1, since the contract CI already uses it on prod.
3. **Play path decided:** whose account, deletion web page, who has admin access.
4. **Separate API key or source tag** for this app.

**If any of 1–4 is missing on 4 Dec:** don't start the app. Run the **demand test** instead. It needs no API work:
- Publish the "₹ per gram index" (30 products, dated, "per label claim") and 10 "how to verify [brand]" pages on the CashKaro blog or a Firebase Hosting page, with normal CashKaro store links.
- Start the Telegram/WhatsApp channel (GTM's idea, and a good one).
- Pass mark (**assumption**, set before starting): 1,000 channel members and 300 index clicks to CashKaro store pages within 3 weeks. If content can't pull that, an app won't.

**If 1–4 are green, the MVP is the PM's scope, minus a few things:**
- Keep: login and guest mode, fitness store list and store page with rate rows, one click-out path (Custom Tab plus the web-only warning, tested on day 2), "Where to buy [brand]" (only stores with rate rows), the bring-your-own-price ₹/g calculator over 30 label-fact products, verify-genuine guides (brand-published sellers only), earnings with the ₹250 progress bar and "expected by", withdraw (copied), Remote Config kill switches, analytics.
- Cut from MVP: stored weekly prices (add in v1.1 only once the founder has done 4 weeks of price checks on time, before launch), price-drop alerts, stacks and creator pages, share pages and App Links, Cloud Functions, in-app missing cashback (link to CashKaro's page), app shortcuts.
- Public launch: mid-January, into the Republic Day sale. Closed beta over the holidays.

---

## 14. Pre-mortem: it's 90 days after launch and the app failed

**1. The data never arrived on time, so we launched late with nothing to sell.** The CashKaro API team didn't map fitness stores, fix the store page or set the tracking host before the holidays. Their 9 Nov asks were already unanswered. Either the launch slipped to February, past the New Year gym rush and the Republic Day sale, or we launched with "See rate on store" on every tile and no price after cashback. Users saw a weaker CashKaro, and the CashKaro push sent them to a thin app once.

**2. CashKaro didn't back it, so it had no distribution.** With no sponsor, the CRM team gave one push instead of two, SEO never added the banners, EarnKaro shortlisted creators but didn't sign them, and the Play account owner wanted legal review that took 3 weeks. The holdout test was never set up, so when someone asked "did this add any orders?", nobody could answer. The app got about 2,000 installs, mostly existing CashKaro users, and fell under the PM's kill line (fewer than 300 monthly tracked buyers).

**3. The price data rotted, then a wrong price went public.** The founder kept the weekly price routine going for 3 weeks while also running GTM, Cards.xtra and CashKaro meetings. By late January half the prices had hidden themselves and the main tool looked empty. Worse, during the Republic Day sale a "price checked today" push showed a price that had already gone back up, and a Reddit thread called the app "another fake deals app". Trust, the only advantage over Zingoy, was gone.

**4. Cashback didn't track, and the 1-star reviews came before the first payout.** Kabir tapped Shop & Earn, Android opened the MuscleBlaze app (or the CashKaro app), he ordered there, and nothing tracked. Three weeks later the Play listing was full of "cashback not received" reviews. The first confirmations would only have landed in March. No one had been paid yet, so there was nothing to set against the reviews.

**5. Nobody had a reason to come back, and trainers had a reason to stay away.** Users bought one tub, saw their cashback in the CashKaro app they already had, and never reopened ours. Restock reminders depended on users reporting their tub size and almost nobody did. Trainers worked out that EarnKaro paid them ₹126 an order against our ₹29 for new users only, posted once for the badge, and went back to their EarnKaro links. D30 retention sat in single digits. The K-factor was close to 0.

---

## 15. Things the plans got right (so we keep them)

- The PM's **week-1 gate** and **kill rule**, written before launch. Keep both, and give the gate real dates.
- The research rule **"route to the brand's own check, never a verdict"** and the PM's cut of price alerts and stacks.
- The Architect's **"price after cashback only where a rate row exists"**, plus the **liftability checks** (no imports outside the folder, `disableHierarchicalLookup`, the root `tsconfig` exclude).
- Android's **20 MB size budget**, **no cashback-guard in the MVP**, and **notification permission only at the moment it's needed**.
- GTM's **honest K-factor (0.1–0.3)**, the **new-to-CashKaro metric**, the **holdout test**, and **starting the Telegram channel before the app exists**. That last idea is the cheapest demand test available.
