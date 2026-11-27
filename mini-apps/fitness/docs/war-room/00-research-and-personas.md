# 00 — Market research and user personas

Role: Market & User Researcher. Written 27 Nov 2026.

How to read this: facts carry a source link. Anything I could not verify is labelled **Assumption** or **Unverified**. CashKaro rates below were read from public cashkaro.com store pages on 27 Nov 2026. Several of those pages contradict themselves (for example a "Flat 3%" header above a "7% on all orders" rate card). Treat every rate as a snapshot. The app must read rates from the API and never hardcode them.

---

## 1. My positions (the short version)

1. **Brand websites pay the most cashback and are also the safest place to buy. Both lead to the same advice.** MuscleBlaze (7%), Nutrabay (6–9% on own brands), and Hyugalife (7–9%) pay 3–6x what Flipkart (1.5%) and Amazon (2.5%) pay. Brand sites are also where buyers worry least about fakes. The app's core message can be "buy from the source, get more back." It is true and it makes money.
2. **The "price per gram of protein" tool is the strongest organic hook, but the CashKaro API can't power it.** The API has no product prices. We would need a small, hand-curated product list in Firestore (about 30 bestselling products to start), or we drop the idea. This is the biggest build-vs-value decision in the plan.
3. **Most fitness stores only pay cashback on website orders, not app orders.** That applies to MuscleBlaze, HealthKart, Nutrabay and Decathlon. Every click-out must open the browser, and we must tell users not to switch to the store's app. Otherwise users lose cashback and blame us.
4. **The "is it genuine" checker must send users to the brand's own verification. We should never call a product or seller fake.** We can't test products. Brands already run checks (ON's TRU Seal code, HealthKart/MuscleBlaze scratch codes). Linking to them, listing authorised sellers and flagging "suspiciously cheap" prices are all safe to build.
5. **Restock reminders are the natural retention loop.** A 2 kg tub lasts about 2 months at one scoop a day. That gives a predictable buying cycle no general deal app uses.
6. **The ₹250 minimum withdrawal is a real problem for beginners.** 5% on a ₹1,000 creatine order is ₹50, so it takes about 5 orders to withdraw. Serious lifters clear ₹250 on a single 2 kg order at 7% (about ₹294).
7. **Blocker to check in week 1:** on production, the mini-app category endpoint returns 0 stores and the store page returns 400. If we can't get a fitness-filtered store list with rates from the API, the product has no data. Until that is confirmed, every other plan is provisional.

---

## 2. Market size and growth

Estimates vary because each firm defines the category differently. Treat any single number with caution.

| Metric | Figure | Source |
|---|---|---|
| India protein supplements, 2025 | USD 912.9 M, 6.27% CAGR 2026–34 | [IMARC via ThePrint](https://theprint.in/ani-press-releases/indias-protein-supplements-market-reaches-912-9-million-in-2025-as-demand-grows-for-gut-friendly-additive-free-formulations/2926598/) |
| India sports nutrition and supplements, 2025 | USD 1.15 B, rising to 3.83 B by 2035 | [Credence Research](https://www.credenceresearch.com/report/india-sports-nutrition-and-supplements-market) |
| India sports nutrition, 2025 (other definitions) | USD 0.68 B (Ken Research) to 1.91 B (IMARC) | [Ken Research](https://www.kenresearch.com/industry-reports/india-sports-nutrition-market.md), [IMARC](https://www.imarcgroup.com/india-sports-nutrition-market) |
| All health supplements, FY26 | USD 5.3 B; protein and sports nutrition is the fastest-growing part at about 19% CAGR FY26–31 | [Redseer via Open](https://openthemagazine.com/business/indias-supplements-market-could-nearly-double-digital-first-brands-want-a-bigger-share-report) |
| Tier 2/3 cities | Supplement growth of about 40–45%, close to metro growth rates | same Redseer report |
| Quick commerce share | In Apr 2026, protein and sports nutrition made up 55% of supplement sales on quick-commerce apps (whey 32%, creatine 8%) | same Redseer report |
| Gym and studio members | About 12.3 M (2024), 0.8% of the population; forecast 23.3 M by 2030; value gyms hold 78% of members | [Deloitte / HFA](https://www.deloitte.com/in/en/about/press-room/indias-fitness-market-to-double-by-2030-per-a-deloitte-and-hfa-report.html), [HFA PDF](https://www.healthandfitness.org/wp-content/uploads/India-Fitness-Market-2025_FINAL_Print.pdf) |
| Gym equipment, 2025 | USD 681 M, rising to 760 M in 2026 | [IMARC](https://www.imarcgroup.com/india-gym-equipment-market) |
| HealthKart (owns MuscleBlaze) FY25 | ₹1,313 Cr operating revenue, about ₹120 Cr profit | [Entrackr](https://entrackr.com/fintrackr/healthkarts-revenue-nears-rs-1400-cr-in-fy25-profit-triples-10652315) |
| Nutrabay FY24 | About ₹99 Cr revenue, profitable | [Inc42](https://inc42.com/?p=509830) |
| Creatine | MuscleBlaze's founder described a "mind-boggling creatine boom" (2024) | [NutraIngredients](https://www.nutraingredients.com/Article/2024/02/14/Mind-boggling-creatine-boom-seen-in-India-and-beyond-says-MuscleBlaze/) |

**What this means:** the core supplement category is worth roughly USD 1 B a year, and its growth is in Tier 2/3 cities and creatine. Quick commerce (Blinkit, Zepto, Instamart) is already a major channel for protein. That competes with us on convenience. **Assumption:** CashKaro does not pay cashback on quick-commerce orders. I found no such store listing.

---

## 3. Where people buy, and what CashKaro pays

Rates were read on 27 Nov 2026. "Web only" means the page says app orders don't earn cashback. Most pages also contain a contradictory "app orders eligible" widget.

| Store | Type | CashKaro rate today | Web only? | Confirmation time | Notes | Source |
|---|---|---|---|---|---|---|
| **MuscleBlaze** | D2C brand | **7%** on all orders (header shows "Flat 3%", which conflicts; a July 2026 blog post said 8%) | Yes | Up to 45 days after the return window | Excludes MB Cash, gift vouchers, fees. Codes: BIOX (5% off protein), GRAB5 | [cashkaro.com](https://cashkaro.com/stores/muscleblaze-coupon-codes) |
| **HealthKart** | Multi-brand + own brands | **2%** (3% shown in the coupon section) | Yes | Up to 45 days | Excludes HK Cash and wallet payments. HealthKart runs its own loyalty currency (HK Cash), which competes with our cashback | [cashkaro.com](https://cashkaro.com/stores/healthkart) |
| **Nutrabay** | Multi-brand + own brands | **Up to 9%**: 9% Bioabsorb, 6% Nutrabay brand, **0% on other brands** | Yes | Up to 60 days | An ON tub bought on Nutrabay earns nothing. "Best deal" logic has to know this | [cashkaro.com](https://cashkaro.com/stores/nutrabay-coupon-codes) |
| **Hyugalife** | Multi-brand + own brand | **Up to 9%**: 9% Hyuga brand, 7% other brands (excluding BSN, Isopure) | Not checked | Not checked | Possibly the best cashback for third-party brands such as MuscleTech | [search result](https://cashkaro.com/stores/hyugalife-coupons) |
| **MuscleTech** | Brand | Flat 5% (July 2026 blog) | Not checked | Not checked | | [CashKaro blog](https://cashkaro.com/blog/how-to-save-on-protein-supplements-in-india/250450) |
| **Myprotein India** | D2C brand | **0%** ("We'll notify you as soon as Cashback is available") | — | — | Popular with serious lifters but earns nothing today. Show an honest "no cashback right now" state | [cashkaro.com](https://cashkaro.com/stores/myprotein-coupons) |
| **GNC**, **Avvatar** | Brands | 0% (GNC per blog FAQ; Avvatar shows "0 CB" in the store index) | — | — | | [CashKaro blog](https://cashkaro.com/blog/how-to-save-on-protein-supplements-in-india/250450) |
| **Amazon** | Marketplace | **2.5% rewards** on Health & Personal Care; **0% on categories not listed**. Sports and fitness are not named | App OK | Up to 30 days (some categories 80) | Sources conflict on whether Amazon "rewards" can be withdrawn to a bank or only redeemed as gift vouchers. Confirm with the CashKaro team | [cashkaro.com](https://cashkaro.com/stores/amazon), [CashKaro blog](https://cashkaro.com/blog/amazon-saving-tips-india/250340) |
| **Flipkart** | Marketplace | **1.5%** on Sports and Food & Nutrition; 0% on Flipkart Health (medicines) | Page contradicts itself; FAQ says app orders track | Up to 35 days | | [cashkaro.com](https://cashkaro.com/stores/flipkart) |
| **Decathlon** | Equipment and activewear | **Up to 2%** for new users, **₹4** for existing users | Yes | Up to 45 days; tracks in 36 hours | Most home-gym gear is bought here or on Amazon. Low rate | [cashkaro.com](https://cashkaro.com/stores/decathlon-coupon) |
| **Cult.fit** | Gym memberships | Offer-led listing; no current rate found. No CashKaro listing found for Cultsport (equipment) | — | — | | [cashkaro.com](https://cashkaro.com/stores/curefit-coupons) |
| Also listed on CashKaro (rates not checked) | Bigmuscles Nutrition, MyFitFuel, Fitspire, Anytime Fitness India | | | | | [Bigmuscles](https://cashkaro.com/stores/bigmuscles-nutrition-coupons), [MyFitFuel](https://cashkaro.com/stores/my-fit-fuel), [Fitspire](https://cashkaro.com/stores/fitspire-coupons), [Anytime Fitness](https://cashkaro.com/stores/anytime-fitness-india-coupons) |

**Not researched (gaps):** Nykaa, Tata 1mg, PharmEasy, Myntra/Ajio activewear (Nike, Puma, HRX), Blissclub, OZiva, Wellbeing Nutrition, Optimum Nutrition's own India site. All of these sell to our personas, and their CashKaro rates should come from the API.

**Competing cashback sites pay similar or higher rates on some stores:** HealthKart up to 5% on Zingoy and 2.75% on Cashaly; MuscleBlaze 7% on Zingoy; Myprotein 6% on ShopBack and 4% on Cashaly. Sources: [Zingoy HK](https://zingoy.com/shopping/healthkart), [Cashaly HK](https://www.cashaly.com/store/healthkart-coupons), [Zingoy MB](https://www.zingoy.com/shopping/muscleblaze), [ShopBack Myprotein](https://www.shopback.com/myprotein), [Cashaly Myprotein](https://www.cashaly.com/store/myprotein-coupons). **What this means:** our rates alone won't win users. The tools and the trust layer have to.

**API fit:** the store-page API (#16 in `docs/api-reference.md`) returns `app_tracking_enabled_android`, `tracking_speed` and `expected_confirmation_days`. That is exactly what we need to show "web only" and "confirms in ~X days". But that endpoint returns 400 on production today.

---

## 4. Prices (needed for price-per-gram and cashback examples)

Snapshot list prices. They change daily, so for illustration only.

| Product | Price seen | Source |
|---|---|---|
| ON Gold Standard whey, 907 g (2 lb) | ₹3,625 (ON India site), ₹5,079 (Nykaa) | [ON India](https://optimumnutrition.com/en-in/angebote), [Nykaa](https://www.nykaa.com/brands/optimum-nutrition/c/1377) |
| ON Gold Standard, 4 kg | ₹13,254 (ON India site) | [ON India](https://optimumnutrition.com/en-in/angebote) |
| ON Gold Standard, 2.27 kg | ₹8,099 (BigBasket) | [BigBasket](https://bigbasket.com/pd/40131693/optimum-nutrition-gold-standard-100-whey-protein-isolate-double-rich-chocolate-muscles-support-227-kg-tub) |
| ON micronised creatine, 250 g | ₹999 | [ON India](https://optimumnutrition.com/en-in/angebote) |
| Budget vs mid-range whey per serving | Nakpro about ₹36–38 vs MuscleBlaze about ₹57–63 | [ClearCals](https://clearcals.com/blogs/muscleblaze-vs-nakpro-vs-naturaltein) |
| Generic tub examples | 1 kg ₹2,400; 2 kg ₹4,200 | [CashKaro blog](https://cashkaro.com/blog/how-to-save-on-protein-supplements-in-india/250450) |
| "Fair" price per gram of protein | ₹2.00–3.50/g (Denzour) vs about ₹1.50/g for bulk concentrate (Prothin). Both are seller blogs | [Denzour](https://denzournutrition.com/blogs/whey-blogs/whey-protein-price-in-india) |

**Worked example (assumption-based):** a 2 kg MuscleBlaze tub at ₹4,200 earns 7%, so ₹294 cashback, enough to withdraw at the ₹250 threshold. The same spend on Amazon at 2.5% earns ₹105, and on Flipkart at 1.5% earns ₹63. This comparison works as a marketing message.

**Existing price-per-gram and price tools:** [Protein Paisa](https://proteinpaisa-com.pages.dev/) (a cost-per-gram whey comparison site), [BuyHatke](https://apps.apple.com/in/app/id895452619) (3-month price history and alerts across Amazon, Flipkart and Nykaa, not fitness-specific), and [CheapestInIndia](https://www.cheapestinindia.com/blog/buying-guide-to-choose-best-whey-or-casein-protein-powder). None of them combines price per gram, cashback and authenticity. That combination is our gap.

---

## 5. The fake and mislabelled supplement problem

- **Strongest data point:** a study in the journal *Medicine* tested 36 popular protein powders sold in India. About 70% had less protein than the label claimed, some only half. About 14% contained fungal aflatoxins and 8% had pesticide residue. Herbal-blend products fared worse than pure whey. [NutraIngredients](https://www.nutraingredients.com/Article/2024/04/29/Protein-products-tested-in-India-don-t-meet-label-claims), [ThePrint](https://theprint.in/health/70-of-36-popular-protein-supplements-sold-in-india-mislabeled-14-contain-toxins-says-new-study/2035264/), [PMC paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10994440/). One named brand (BigMuscles) disputed the findings and filed a lawsuit. This is a legal warning for us: **never name brands as "bad" in the app.**
- **Counterfeits:** there is no rigorous figure. An oft-quoted "60–70% of supplements are fake" claim is attributed to an old ASSOCHAM study and is **unverified** ([Zee News](https://zeenews.india.com/health/from-fake-muscles-to-fake-protein-powder-how-to-identify-fake-whey-protein-powders-2508542)). Police have raided fake supplement factories (a Noida case is reported). The fear is real and widespread even where the numbers are soft.
- **What brands already offer for verification (our checker can route to these):**
  - Optimum Nutrition India: scratch the TRU Seal for a 6-digit code, then verify at authenticateon.in or by SMS "ON <code>" to 57575 ([ON support](https://service.optimumnutrition.com/en/support/solutions/80000457398)).
  - HealthKart / MuscleBlaze: scratch-code authenticity sticker plus a HealthKart authenticity mark; HealthKart says it buys only from brands or official importers. MuscleBlaze also launched a home test kit for protein powder (2022) ([FoodNavigator](https://www.foodnavigator.com/Article/2022/08/16/MuscleBlaze-develops-test-kit-for-consumers-to-verify-protein-powder-authenticity/)).
  - Common community rules of thumb: buy from the brand site or its official importer, check the GST bill and FSSAI number, and be wary of a 2 kg tub priced 40–50% below market ([guide](https://www.osoaa.in/blogs/fitness-and-supplement/fake-protein-powder-in-india-how-to-actually-check-if-your-whey-is-real)). Many forum users say "never buy supplements on Amazon/Flipkart" ([TechEnclave](https://techenclave.com/t/whey-protein-where-to-buy/231340?page=4)). This is opinion, but it is common.

**What the checker can safely be:** (1) "How to verify this brand", with deep links to the brand's own check; (2) "Authorised sellers for this brand", from a curated Firestore list; (3) a price-sanity flag ("this is X% below the usual price; be careful"); (4) never a verdict of "fake" or "genuine".

---

## 6. Rules that apply (FSSAI, ASCI)

I am not a lawyer. These are the rules that matter for product and GTM decisions.

- **FSSAI Health Supplements and Nutraceuticals Regulations 2022**, in force from 1 Jul 2024, replaced the 2016 rules ([Khaitan bulletin](https://khaitanco.com/sites/default/files/2025-02/Food%20Safety%20Bulletin%20-%20Issue%201%20-%20February%2011%202025.pdf)).
- **Protein crackdown:** after the label study, FSSAI was reported to be preparing stricter action on protein supplements with misleading claims ([afaqs](https://www.afaqs.com/news/brands/fssai-plans-to-introduce-stricter-rules-for-protein-supplements), [Medical Dialogues](https://health.medicaldialogues.in/diet-and-nutition/fssai-enforces-stricter-regulations-on-protein-supplements-after-study-reveals-misleading-claims-131083)). In Aug 2026 FSSAI reportedly sent notices to 12 e-commerce companies including Amazon and Flipkart, and cancelled one Amazon warehouse licence (misleading claims in general). In Oct 2026 it sent notices over a high-protein product aimed at GLP-1 users, naming Amazon, Flipkart and Netmeds ([Agro & Food Processing](https://agronfoodprocessing.com/?p=31922), [Business Today](https://www.businesstoday.in/amp/india/story/why-is-fssai-cracking-down-on-food-brands-538120-2026-06-19)). I found no final protein-specific rules.
- **ASCI influencer guidelines:** every paid or affiliate post must carry an upfront, prominent ad disclosure. Health and nutrition influencers must hold a relevant qualification and state it **when they give technical or health advice**. Since April 2025 this applies only when advice is given ([ASCI PDF 2023](https://www.ascionline.in/wp-content/uploads/2023/08/GUIDELINES-FOR-INFLUENCER-ADVERTISING-IN-DIGITAL-MEDIA.pdf), [Storyboard18](https://www.storyboard18.com/amp/advertising/asci-modifies-influencer-guidelines-update-for-health-and-finfluencers-63523.htm)). **The advertiser is responsible for making sure influencers comply.** If we run the EarnKaro creator push, that responsibility falls on us.

**Effects on the plan:** in-app copy must not make health claims ("builds muscle faster", "boosts immunity"). The stack builder must be framed as "what people commonly buy together", not as advice. Creator briefs must include #ad disclosure and a "no medical claims" rule. Products under FSSAI notice could become a reputational risk if we promote them, so we need a way to hide a product quickly through Remote Config.

---

## 7. Competitors and communities

| Type | Who | What they do well | Gap we can fill |
|---|---|---|---|
| Other cashback sites | Zingoy, Cashaly, ShopBack, PaisaWapas, GoPaisa | Similar or higher rates on some fitness stores | None is fitness-specific; none has price-per-gram or authenticity help |
| Price trackers | BuyHatke, PriceHistory, Protein Paisa | Price history and alerts | No cashback, no authenticity help, mostly marketplace-only |
| Deal communities | DesiDime Telegram (80K+), GrabOn (20K+), loot channels with 8K–223K subscribers ([EarnKaro list](https://earnkaro.com/blog/loot-deals-telegram-channels/), [DesiDime](https://www.desidime.com/join-telegram)) | Speed and FOMO | **No dedicated supplement-deals channel turned up in search.** Assumption: small ones exist, but none is a known, trusted name. Opening slot for us |
| Brand loyalty | HK Cash, MB Cash, Myprotein app-only deals ([Myprotein app](https://www.myprotein.co.in/c/the-supplement-mag/app)) | Pull users into brand apps | Brand apps mean users **lose CashKaro cashback**. We have to keep users on the web route |
| Fitness platforms with commerce | Cult.fit (600+ gyms plus app plus supplements and equipment), Fittr (claims 4.5 M community members, 600–700 coaches) ([Fittr](https://www.thenewsminute.com/article/how-fittr-cracked-fitness-code-and-grew-rs-100-crore-business-118686)) | Habit and community | Locked to their own brands and services, not neutral |
| Quick commerce | Blinkit, Zepto, Instamart (85%+ of quick commerce) ([MMA/Publicis](https://mmaglobal.com/files/documents/quick-commerce-playbook-india-2025-by-mma-global-india-publicis-commerce_final.pdf)) | 10-minute delivery; 55% of their supplement sales are protein | Smaller packs and higher prices per gram. Our price-per-gram tool shows the cost of convenience |
| Reddit | r/IndianFitness, r/Fitness_India (has a whey megathread) | Trusted peer advice, very anti-fake | Member counts not found. Do not spam. Earn mentions through a genuinely useful free tool |

**Creator money (EarnKaro):** advertised affiliate commissions are HealthKart 3%, MuscleBlaze 3%, OZiva up to 18%, Suprfit 25% ([EarnKaro fitness programs](https://earnkaro.com/blog/fitness-affiliate-programs), [MuscleBlaze](https://earnkaro.com/blog/muscleblaze-affiliate-program)). Commissions on the big protein brands are thin, so creators will want something beyond commission: credibility and a nice shareable "my stack" page.

---

## 8. User personas

All names are fictional. Spend figures are **assumptions** based on the prices above, not survey data. We should check them with 10–15 real user calls in week 1.

### P1. "The Hostel Beginner": Aarav (fictional), 20, engineering student, Indore (Tier 2)
- **Monthly fitness spend:** ₹800–2,000. Buys in bursts during sales.
- **Buys:** 250 g creatine (about ₹600–1,000), 1 kg budget whey (Nakpro, AS-IT-IS, Avvatar) every 1–2 months. Mostly Amazon and Flipkart, sometimes the MuscleBlaze site during sales.
- **Finds deals through:** Hindi YouTube fitness creators, his gym trainer, hostel friends, Amazon sale banners.
- **Biggest fear:** wasting scarce money on a fake or under-dosed tub. Confused by whey vs isolate vs "mass gainer".
- **Would install for:** "Cheapest real protein per gram right now" and a one-tap "is this brand genuine and how do I check?"
- **Would keep it for:** a price-drop alert on the one tub he wants. Small cashback that adds up. The ₹250 threshold annoys him; progress to ₹250 needs to feel visible and close.
- **Quote:** "Mere paas ek hi tub ka budget hai. Agar woh fake nikla toh poora mahina waste." ("I only have budget for one tub. If it turns out fake, the whole month is wasted.")

### P2. "The Serious Lifter": Kabir (fictional), 27, software engineer, Bengaluru (Tier 1)
- **Monthly fitness spend:** ₹4,000–7,000 on supplements; gym membership on top.
- **Buys:** 2 kg whey every month (ON Gold Standard, MB Biozyme, Isopure), creatine, pre-workout, fish oil, multivitamin. Buys on the MuscleBlaze site, HealthKart, Nutrabay, sometimes Myprotein, and rarely Amazon because of fakes.
- **Finds deals through:** r/IndianFitness, brand sale emails, one or two Telegram deal channels, word of mouth at the gym.
- **Biggest fear:** label accuracy (he knows the "70% mislabelled" study), and paying full price a week before a flash sale.
- **Would install for:** price per gram plus cashback across brand sites in one view ("effective price after cashback"), and lab-test or verification info.
- **Would keep it for:** a restock reminder timed to when his tub runs out, sale-calendar alerts, and cashback big enough to matter (₹250+ per order).
- **Quote:** "I don't care about 'upto 60% off'. Tell me the rupees per gram after cashback, from a seller I trust."

### P3. "The Home-Workout Professional": Neha (fictional), 34, marketing manager, Gurugram (Tier 1), hybrid work
- **Monthly fitness spend:** ₹1,000–2,500 on supplements, plus lumpy equipment buys of ₹3,000–25,000 a few times a year (adjustable dumbbells, mat, bands, a cycle or treadmill).
- **Buys:** Decathlon, Amazon, Flipkart, occasionally Cult.fit / Cultsport.
- **Finds deals through:** Amazon search, colleagues, YouTube home-workout channels, bank card offers.
- **Biggest fear:** wasting time comparing; buying cheap equipment that breaks; clutter.
- **Would install for:** curated "home gym starter kits" by budget (under ₹5k, under ₹15k) with cashback shown.
- **Would keep it for:** big-sale alerts (Amazon/Flipkart sale days, Decathlon) and a low-effort feed. **Weak retention:** she buys rarely, so she is a seasonal user and needs push.
- **Quote:** "Just tell me the three things I actually need and where to buy them. I don't have time to read 40 reviews."

### P4. "The Women's Fitness Buyer": Ishita (fictional), 26, product analyst, Pune (Tier 1/2)
- **Monthly fitness spend:** ₹1,500–3,500 on supplements and activewear.
- **Buys:** whey or plant protein, collagen, multivitamins and iron (OZiva, Wellbeing Nutrition, MuscleBlaze), plus activewear (Decathlon, Blissclub, Myntra). Shops on Nykaa, brand sites and Amazon.
- **Finds deals through:** Instagram fitness creators, Nykaa sale notifications, friends.
- **Biggest fear:** "women's" products sold at a premium for the same protein (OZiva markets 23 g of protein per serving with herbs, [NutraIngredients](https://www.nutraingredients.com/Article/2020/04/23/Female-first-OZiva-seeking-to-strengthen-line-up-in-fitness-and-beauty-supplements-in-India)); gym-bro tone everywhere; myths ("whey makes you bulky").
- **Would install for:** a tone that doesn't talk down to her, price-per-gram that exposes the "pink tax", and filters for her needs (lactose-free, plant-based, iron).
- **Would keep it for:** activewear and wellness deals between protein purchases.
- **Data gap:** I found no reliable figure for women's share of supplement buying. A vendor claim that women's creatine buying grew 4x faster than men's in Q1 2025 is **unverified**.
- **Quote:** "Why is the 'for her' protein ₹400 more for less protein? Just show me the numbers."

### P5. "The Trainer-Creator": Vikram (fictional), 31, gym trainer with about 25K Instagram followers, Jaipur (Tier 2)
- **Monthly fitness spend:** ₹3,000–5,000 personally. He shapes ₹50,000+ a month of client purchases (**assumption**: 15–25 clients asking "which whey?").
- **Buys:** whatever he recommends. Today he shares brand discount codes, Amazon links or EarnKaro links.
- **Finds deals through:** brand reps, distributor contacts, other trainers.
- **Biggest fear:** recommending something that turns out fake or mislabelled and losing client trust. Thin 3% commissions. ASCI disclosure rules he half-understands.
- **Would install for:** a shareable "Vikram's stack" page with tracked links, showing clients the effective price and where to buy genuine products.
- **Would keep it for:** visible earnings and less time answering the same WhatsApp questions.
- **Open question for the PM and engineering:** can a CashKaro or EarnKaro referral be attributed from inside our app? Not confirmed by the API docs I read.
- **Quote:** "Every client asks me the same question. Give me one link I can send that's cheap, genuine, and pays me something."

### P6. "The CashKaro Deal Hunter": Sameer (fictional), 38, small-business owner, Lucknow (Tier 2), existing CashKaro user
- **Monthly fitness spend:** ₹500–1,500 on average, irregular. Buys for himself and his teenage son.
- **Buys:** whatever has the best cashback that week. Amazon and Flipkart, sometimes HealthKart.
- **Finds deals through:** the CashKaro app and email, Telegram loot channels, DesiDime.
- **Biggest fear:** cashback not tracking, or slow confirmation (45–60 days for fitness stores).
- **Would install for:** a fitness-only bonus (higher rate or a first-order bonus) pushed through the CashKaro app he already trusts.
- **Would keep it for:** reliable tracking and fast withdrawal. Weak loyalty otherwise, because the main CashKaro app already does the job. **Risk:** we pull users away from CashKaro instead of adding new ones. GTM should measure new-to-CashKaro users separately.
- **Quote:** "Same CashKaro cashback, why do I need another app? Give me something extra and I'll try it."

### Persona priority (my recommendation)
1. **P2 Serious Lifter.** Highest spend per order, clears ₹250 in one order, monthly cycle, loudest in communities. He is the seed user who writes the Reddit post.
2. **P1 Hostel Beginner.** Biggest volume and fits the Tier-2 growth. Low revenue per user. Acquire through creators (P5) and free tools.
3. **P5 Trainer-Creator.** Distribution, not revenue. One trainer brings 15–25 buyers.
4. P4, then P3, then P6. P6 is the cheapest to acquire but the lowest in new value.

---

## 9. Open questions to settle before building

1. Can the CashKaro mini-app API return a fitness-filtered list of stores with live rates in production? (Category endpoint: 0 stores; store page: 400.) **This is the blocker.**
2. Is CashKaro Amazon "rewards" money withdrawable to bank or UPI? Sources conflict.
3. Does CashKaro track Hyugalife, Myntra, Nykaa, Tata 1mg and Blissclub for fitness categories, and at what rates?
4. Who maintains the product-price list for price-per-gram (the founder by hand? how many products? how often?), and do store terms allow automated price collection? **Assumption:** scraping store sites carries terms-of-service risk, so start with manual curation.
5. Can creator (EarnKaro) attribution work from inside our app?
6. Validate persona spend numbers with 10–15 short user calls (gym-floor intercepts plus Reddit/Telegram DMs) in week 1.
