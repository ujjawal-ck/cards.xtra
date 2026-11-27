# War-room minutes: fitness deals app (working name GainKaro, powered by CashKaro)

**Dates:** memos written Fri 27 Nov 2026. **Chair:** final decision-writer. **Output:** [`../PLAN.md`](../PLAN.md), which wins wherever it differs from a memo below.

The founder's fixed decisions were not reopened: same CashKaro mini-app API, deals plus light tools (no tracker), new brand "powered by CashKaro", separate Expo app in `mini-apps/fitness/`, Firebase as the only own backend, zero paid budget, founder plus Claude, MVP in about 4 weeks.

---

## Who was in the room

| Seat | Role | Memos |
|---|---|---|
| Researcher | Market and user research, personas | [00](00-research-and-personas.md) |
| PM | Product Manager: positioning, scope, metrics | [01](01-pm.md), [03](03-pm.md) |
| GTM | Go-to-market and growth strategist | [01](01-gtm.md), [03](03-gtm.md) |
| Architect | Senior software engineer: code, data, Firebase | [01](01-architect.md), [03](03-architect.md) |
| Android | Senior Android developer: Play, size, click-outs, release | [01](01-android.md), [03](03-android.md) |
| User panel | Six simulated users (Aarav, Kabir, Neha, Ishita, Vikram, Sameer; all fictional). Hypotheses, not evidence | [02](02-user-panel.md) |
| Skeptic | Red team | [02](02-skeptic.md) |
| Chair | Resolved the debate, wrote the plan | [`../PLAN.md`](../PLAN.md), this file |

Round 1 (`01-*`): each role's opening plan. Round 2 (`02-*`): users and the Skeptic attack it. Round 3 (`03-*`): each role rebuts and revises.

---

## Memo summaries

- **[00 Research and personas](00-research-and-personas.md).** The supplement market is roughly USD 1 B a year, growing fastest in Tier 2/3 cities and creatine. Brand sites pay 3–6x the cashback of Amazon/Flipkart, but most pay only on web orders, and Nutrabay pays 0% on third-party brands like ON. The CashKaro API has no product prices, and production returns no fitness stores today. Six personas; Kabir (serious lifter) first.
- **[01 PM](01-pm.md).** One job: where to buy the real product, its ₹/g, and the cashback. Week-1 gate on attributed links; cut price alerts and the stack builder; north star = Monthly Tracked Buyers; kill rule written up front. Brand: GainKaro.
- **[01 GTM](01-gtm.md).** Launch into the New Year gym rush (4 Jan), lean on CashKaro's base and 50 founding trainers, reuse CashKaro's referral programme, and start a supplement-deals Telegram channel now. Honest K-factor 0.1–0.3; 20–40K installs in 90 days (later cut).
- **[01 Architect](01-architect.md).** Copy (don't share) Cards.xtra code with provenance; same token names, new values; root `tsconfig` exclude first; catalogue in Firestore published from a laptop script; weekly hand-checked prices; price-drop alerts via FCM topics; 4-week plan.
- **[01 Android](01-android.md).** Publish from CashKaro's Play organisation account; open every click-out in a Chrome Custom Tab; ≤ 20 MB download; no cashback-guard; Firestore over REST plus Cloud Functions on Blaze for price pushes; staged rollout.
- **[02 User panel](02-user-panel.md).** Users install for the trust layer (where to buy with honest 0% rows, how to check a tub), stay for money proof (₹250 bar, "expected by", claims), and share numbers they can check. A weekly price check is not an "alert"; don't force Amazon into a Custom Tab; don't promise trainers pages that don't exist; fix the catalogue mix for budget and women buyers.
- **[02 Skeptic](02-skeptic.md).** Not ready to build: no data on production (open since 9 Nov), three products described across five plans, ~15 unowned CashKaro favours, trainers earn 4x more on EarnKaro, "Real protein" is an unsupported claim, Firestore quota can be drained, no account-deletion path. Proposed a smaller MVP and a no-app demand test.
- **[03 PM](03-pm.md).** Concedes most Skeptic points. New gates (sponsor, Play path, own key), "Where to buy" becomes the hero, "Real" dropped, restock to LATER, sale alerts in, mid-January launch, stored prices must earn their way in.
- **[03 GTM](03-gtm.md).** Content-first from 30 Nov whatever the gate says; quiet launch when approved, loud launch only at a sale with proven tracking; 15-trainer pilot with honest maths; 5 asks under one sponsor; estimates cut to 7–14K installs.
- **[03 Architect](03-architect.md).** No Firestore at MVP: bundled catalogue plus Remote Config, Spark plan, no laptop key; per-store opener; tiered API gate; display rules enforced in code; on-phone proxy for the north star.
- **[03 Android](03-android.md).** Per-store opener with a day-2 routing test (incl. the CashKaro app); Remote Config catalogue; login keeps the shopping trip; CI permission allowlist; soft launch ~11 Jan; `com.cashkaro.<brand>`.

---

## The five biggest disagreements and how they were settled

| # | Disagreement | Sides | Ruling | Why (one line) |
|---|---|---|---|---|
| 1 | **Scope: which product are we building?** Price-drop alerts, stacks and an in-app weekly price board | Architect, Android, GTM (01) built all three; PM cut them; panel and Skeptic called weekly checks "not alerts" | **PM's scope.** Alerts LATER, stacks CUT, no stored prices in the app at launch (monthly dated web index instead) | Only build on data we have; an in-app price looks live and goes stale exactly in sale weeks |
| 2 | **How the catalogue reaches the phone** | Architect: native Firestore SDK + laptop service-account key. Android: Firestore REST + Cloud Functions on Blaze | **Neither: bundled snapshot + Remote Config, Spark plan, published under the founder's own login, no key** | Removes the quota-drain attack, the billing owner and the loose key in one move, and it stays inside "Firebase only" |
| 3 | **How click-outs open** | PM: always the browser. Android: always a Custom Tab. Panel: Amazon users are logged into the app, not Chrome | **Per store:** Custom Tab + warning for web-only and unknown stores; system open where app orders track; cautious value wins on conflict; day-2 routing test decides | Protects cashback at web-only brand sites without putting a login wall in front of Amazon buyers |
| 4 | **Gate and launch timing** | PM 01: a Day-3 gate. GTM 01: public 4 Jan. Skeptic: the CashKaro asks have been open 18+ days | **The 4-week clock starts at API proof (sponsor + Tier A data). Quiet launch ~11 Jan; loud launch only at an announced sale, with 30 pending orders and claims ≤ 8/100** | We can't control CashKaro's speed; we can control not spending the one loud launch before tracking works |
| 5 | **Trainers as the distribution engine** | GTM 01: 50 founding trainers with stack pages. Skeptic and Vikram: ~₹126 per tub via EarnKaro vs ~₹29 via referral, and the page doesn't exist | **15-trainer pilot, honest maths, no stack page or badge; scale only with EarnKaro creator credit or a CashKaro-funded bounty (founder decision 7)** | A channel with no economic reason to join is not a channel |

### Other points the chair settled
- **Gates:** sponsor and Tier A data gate the *start*; own key/source tag and Play path gate *submission* (PM wanted all on 4 Dec). Config and paperwork can land mid-build; data and a sponsor can't be worked around.
- **Login resume:** after OTP, a "Continue to [store]" button (Android) rather than an automatic browser jump (Architect). A surprise jump feels broken; the button still fixes the leak at `useClickOut.tsx` lines 98–99.
- **Missing cashback:** copied behind a flag, off by default; the "Report missing cashback" row is never cut and links to CashKaro's page until a CashKaro engineer review and one real claim test (Architect). This satisfies both the panel (a claim path on day 1) and the Skeptic (riskiest copy).
- **Share:** text share with a tagged Play link is MUST; the image card is the first SHOULD (GTM wanted the image as MUST). Text gives the loop and attribution; the image adds a native library and legal-review surface.
- **Restock reminders:** LATER (PM, Android) over a cut-first MUST (Architect). Users buy at sales, and it needs a tub-size answer we rarely get.
- **Play fallback account:** start the paperwork in parallel (Architect, GTM) rather than no fallback (Android). D-U-N-S verification can take weeks; paperwork is cheap.
- **Push caps:** at most 2 a week across all topics, 1 a day, quiet hours 10 pm–8 am, no price figures, no same-day duplicate of a CashKaro push.
- **Package id:** `com.cashkaro.<brand>` or CashKaro's existing prefix (Android), not `in.cashkaro.*`.
- **Day-90 MTB target:** lowered to ≥ 450 (range 300–600). GTM's 600–1,200 didn't fit its own 700–1,400 cumulative tracked-buyer estimate.

---

## All files
- [`../PLAN.md`](../PLAN.md): the build-ready plan
- [`00-research-and-personas.md`](00-research-and-personas.md)
- [`01-pm.md`](01-pm.md)
- [`01-gtm.md`](01-gtm.md)
- [`01-architect.md`](01-architect.md)
- [`01-android.md`](01-android.md)
- [`02-user-panel.md`](02-user-panel.md)
- [`02-skeptic.md`](02-skeptic.md)
- [`03-pm.md`](03-pm.md)
- [`03-gtm.md`](03-gtm.md)
- [`03-architect.md`](03-architect.md)
- [`03-android.md`](03-android.md)
