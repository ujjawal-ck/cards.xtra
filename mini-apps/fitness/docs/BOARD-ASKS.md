# GainKaro: what we need before the board (one page)

Status on 29 Nov 2026: four independent reviewers (senior PM, senior designer, growth lead, board member) scored the plan NO-GO in every round (best average 7.8 of 10). What they ask for is facts, not more writing. Each line below is one fact, with who has it and what it unlocks. Send sections 2 and 3 as they are.

## 1. Already checked (no one needs to do anything)
| Check | Result (live API, 29 Nov 2026) |
|---|---|
| Per-brand rates are real, not store headlines | Hyugalife pays 9% on its own brands, 7% on other brands, **0% on Optimum Nutrition, BSN and Isopure**. Nutrabay pays 9% on Bioabsorb, 6% on its own brand, **0% on all others**. The app now shows these honestly. |
| Real best rate for the catalogue brands | MuscleBlaze 7% (own site, all orders), MuscleTech 4.5% (own site), HealthKart 2% (all orders), Optimum Nutrition best 2% (HealthKart), TrueBasics 5%, Fuel One 2.5% |
| Where cashback is tracked | 5 minutes at every store checked; confirmation 45 days (MuscleBlaze, HealthKart), 50 days (Hyugalife), 60 days (Nutrabay); **website orders only, not the stores' apps** |
| Product API (fitness) | **0 fitness products scraped.** Scraped terms: mobile, sunscreen, moisturizer, laptop, face wash. No cross-retailer match key. |

## 2. For the PM (you), by Mon 30 Nov
1. **Stage 1 team and cost.** Who works on it, for how many weeks, at what cost. Blank means the board paper is not ready.
2. **A named designer** and the date the three frames are due (the prototype exists as a draft, scored 7/10 for visual craft).
3. **Names and written reply dates** for the CashKaro contacts in section 3.
4. **CashKaro-today test (U12, under a day).** In the live CashKaro app, search "MuscleBlaze", "HealthKart" and "Optimum Nutrition". Record the number of taps and seconds to see which store pays most for that brand, with screenshots. If CashKaro already answers in 3 taps or fewer, the recommendation becomes "build this as a fitness hub inside CashKaro".
5. **Five to eight short calls** with people who buy supplements monthly (the persona is desk research so far).

## 3. For CashKaro (send as written), by Fri 4 Dec
**To: CashKaro leadership (sponsor) and data team**
1. A named sponsor who agrees in writing: the metric GainKaro is judged on, the CRM slots it gets, and the day-90 stop rule.
2. For the top 3 fitness stores, last 90 days: clicks, orders, average order value, commission per order. Also the current monthly fitness click-outs and orders, and the repeat-purchase rate.
3. The real category rates for the top 5 fitness stores.
4. Names for the analyst who will read the holdout test.

**To: CashKaro API team**
5. Re-check on production that the fitness stores return live rates (open since 9 Nov), and that a test click appears in the exit-click log.
6. A source tag so CashKaro can count GainKaro clicks apart from the CashKaro app and Cards.xtra.
7. Whether a tracked link can take a destination URL (product page), and whether app orders attribute.
8. Whether rates are available per brand (the store pages show brand rows such as "Hyuga brand 9%", but the API returns only the headline).

**To: the team that runs the BFF**
9. Agreement to log fitness store rates every 30 minutes (store, rate, timestamp), so a rate history exists after two weeks.

**To: the automation team (only for the later product screens)**
10. Scrape fitness terms (whey protein, creatine, pre-workout, multivitamin, running shoes, activewear, gym gear, smartwatch), run the cleaning step, and add a match key across retailers.

## 4. What this unlocks
| Fact supplied | What changes in the plan |
|---|---|
| 1, 2 above (cost, commission, click-outs) | A real break-even number and kill rule instead of "from the G0 sheet" |
| U12 | Standalone app, or a fitness hub inside CashKaro |
| 5 to 6 (CashKaro API) | Whether tracked orders can be measured at all |
| Designer named | The visual score can be judged on real frames |

When these are in, the four-reviewer review is re-run on the updated plan.
