# GainKaro business case (draft, 30 Nov 2026)

Every figure is tagged **[S] sourced**, **[A] assumption (illustrative, replace)** or **[U] unknown (to be pulled)**. Nothing tagged [A] is a forecast. The case is a model with its inputs exposed, so the board can see which number decides it.

## 1. What GainKaro is for CashKaro
A fitness-only front door to CashKaro's existing tracked-click and cashback rails: it shows the real per-store, per-brand rate before you shop, then watches your order until the money lands. It adds no new commission source. It can only earn CashKaro money in three ways:
1. **New-to-CashKaro buyers** who would not have come through the main app (acquisition).
2. **More fitness orders from existing users** who now compare and return (incrementality).
3. **Higher conversion** because the rate is shown honestly per brand (fewer disappointed users, fewer missing-cashback tickets).

Anything GainKaro simply moves from the CashKaro app to GainKaro earns CashKaro nothing. This is the central business question and the model below measures it.

## 2. The model (all inputs exposed)
Monthly contribution from GainKaro = **I × O × C × (1 − X)**

| Symbol | Meaning | Value |
|---|---|---|
| I | Monthly tracked buyers (users with at least one fitness order tracked from a GainKaro click) | [U] set by acquisition, see 4 |
| O | Orders per tracked buyer per month | [U] from the CashKaro 90-day fitness actuals |
| C | CashKaro commission per order (net of cashback paid out) | [U] from the same sheet |
| X | Share of those orders CashKaro would have had anyway (cannibalisation) | [U] measured by the 10% holdout (see 5) |

**Break-even:** monthly cost ÷ (O × C × (1 − X)) tracked buyers. At X close to 1 the product earns nothing and the answer is to fold it into CashKaro.

### Illustrative scenarios (every number is an [A] assumption, not a forecast)
These exist only to show which input decides the case. They are replaced by the CashKaro actuals sheet.

| Scenario | O (orders per buyer per month) | C (net commission per order) | X (would have bought anyway) | Net contribution per tracked buyer per month = O × C × (1 − X) |
|---|---|---|---|---|
| Low | 0.3 | ₹40 | 0.8 | ₹2.40 |
| Base | 0.5 | ₹60 | 0.6 | ₹12.00 |
| High | 0.8 | ₹90 | 0.4 | ₹43.20 |

**Break-even tracked buyers = monthly cost ÷ the last column.** Example: at a monthly cost of ₹1,00,000 [A, illustrative], the base case needs about 8,300 tracked buyers a month, and the low case about 41,700. So the question the board should ask is not "does the app work" but "can this channel reach thousands of tracked buyers, and how many would have bought through CashKaro anyway (X)?". X, not O or C, moves the answer most, which is why the holdout and the source tag come before any scale-up.

## 3. Cost (monthly, run state)
| Item | Value |
|---|---|
| BFF on Vercel (Hobby today; Pro if cron or traffic needs it) | [S] plan limits per Vercel; Pro price [U] confirm |
| Product Data API hosting and scraping | [U] automation team |
| Firebase (push, only when push ships) | [U] usage-based; none today |
| Team (design, engineering, PM, data) | [U] PM states team and weeks; the build so far was done by one PM with AI assistance |
| CRM and acquisition | [U] CashKaro growth |

## 4. Acquisition (where I comes from)
Channels, each with an owner to be named: CashKaro CRM push to the fitness segment, an in-app CashKaro banner, brand and blog search, trainer and gym partnerships. **[U] expected installs, install-to-click-out rate and click-to-order rate per channel** come from the CashKaro growth team. The model refuses a target I until those exist.

Click-to-order guardrail: **3% [S, internal PLAN.md]**. Below it at day 90 the standalone app is stopped.

## 5. Proving incrementality (the part the board should insist on)
- A **10% holdout** of CRM-reached users get no GainKaro nudges; compare fitness orders per user. **Money events (tracked, confirmed, payout) are never withheld.**
- A **source tag** so CashKaro counts GainKaro clicks apart from the CashKaro app and Cards.xtra ([U] API team; the app currently sends no source tag).
- **Cannibalisation read monthly:** share of GainKaro orders from users with a CashKaro order in the prior 90 days.
- A named **analyst** reads the holdout at day 45 (interim) and day 90 (final), with the stated minimum detectable lift. If a 10-point lift cannot be detected at the install volume reached, the paper says so and the result is directional only.

## 6. Kill rule and fold outcome
- **Stop the standalone app at day 90** if monthly tracked buyers are below break-even **or** click-to-order is below 3%.
- **Fold-in list** (what survives inside CashKaro if the app stops): the brand rate ladder and order watch, the data-driven rate matching, the product feed screens. This is a pre-agreed good outcome, not a failure.
- If CashKaro's own app already answers "which store pays most for my brand" in 3 taps with correct rates, the recommendation is the fold outcome and no standalone launch ([U] test pending; takes under a day).

## 7. Retention economics (why the loop matters)
First payout needs the ₹250 minimum [S, API `payment_threshold`] and the store's confirmation wait [S, 45 to 60 days on the stores checked]. At an assumed ₹4,000 to ₹7,000 monthly supplement spend [A, persona from desk research, no user calls yet] and a category rate near 2% [S, HealthKart 2%; MuscleBlaze 7% on its own site], reaching ₹250 takes roughly 2 to 6 months of spend plus the confirmation wait. That latency is why the app shows tracked orders, a status line and exact progress to ₹250, and never promises money early.

## 8. Risks that move the numbers
| Risk | Effect | Mitigation |
|---|---|---|
| No fitness products in the product feed yet [S, live check 29 Nov] | the shelf and product screens are empty until scraping starts | request in BOARD-ASKS; screens show honest empty states; the brand and store rate screens work today |
| Rates per brand are not in the API payload [S] | an honest "rate varies" row instead of a number | ask CashKaro for brand rows; the app matches them automatically when they appear |
| Retailer terms on scraped prices and images | legal exposure | written legal opinion before any wider launch |
| Cannibalisation | zero incremental profit | holdout and source tag; fold outcome |

## 9. What the board is asked to decide
1. **Stage 1 (now):** fund the evidence work (tests, the CashKaro actuals sheet, the source tag, scraping fitness terms) at a cost the PM states. [U] cost.
2. **Stage 2 (only if Stage 1 passes):** fund the standalone launch to a day-90 read against the kill rule above.

*Open inputs are listed with owners and dates in [BOARD-ASKS.md](BOARD-ASKS.md). This document is replaced by real numbers as they arrive.*
