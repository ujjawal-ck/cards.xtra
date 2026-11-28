# GainKaro competitive teardown

**Written:** Sun 29 Nov 2026. **For:** the board review of GainKaro, powered by CashKaro.
**Question:** Is a supplement-deals app too narrow? Why would anyone pick it over the CashKaro app? What should the broader proposition be?

---

## 0. The answer in one screen

- Supplements are not a niche. They are the biggest and fastest-growing fitness spend that happens online. Keep them as the anchor.
- The real weakness is not "creatine". It is that GainKaro and CashKaro read the **same rates from the same API**. On money alone, GainKaro gives no reason to switch. The reason has to be clarity, tools and a fitness-only view of your money.
- **Recommended:** turn GainKaro into the **fitness spend hub**: every category a person buys to train (supplements now; activewear, shoes, gear and wearables as CashKaro maps those stores), ranked by live cashback per brand, plus "My regulars" and a fitness-only savings ledger.
- Gym memberships are **not** buildable today. CashKaro shows cult.fit and Anytime Fitness at 0%.
- Breadth depends on one ask. The README says the mini-app API lists no gear or activewear stores today. CashKaro's website does list Adidas, Puma and Noise with cashback.

---

## 1. How this was researched, and the limits

- Sources are web pages, App Store listings, company support pages and press, read on 29 Nov 2026. Every competitor claim has a URL next to it.
- App ratings are **iOS App Store** figures (the listing country is in the URL). Google Play pages did not load in my tool, so **Play installs and ratings are unverified** for every app.
- "Home screen" for HealthKart and MuscleBlaze is their **web homepage**. Their Android app home is **unverified**. For other apps, the above-the-fold layout is unverified unless a source is given.
- Nykaa's category page returned HTTP 403. Nykaa facts come from search snippets of Nykaa's own pages and press.
- Rates and offers change daily. Treat any rate here as a dated snapshot, not a fact about today.
- Internal facts (from `docs/PLAN.md` and `README.md`) are labelled **internal** and were not re-checked.

---

## 2. Market context (why supplements are the right anchor)

- India's health supplements market was worth **$5.3 billion in FY26**. Redseer projects **$8.5–10 billion by FY31**. Online share could rise from about **24% to 46–50%**. ([Open, citing Redseer, 19 Nov 2026](https://openthemagazine.com/business/indias-supplements-market-could-nearly-double-digital-first-brands-want-a-bigger-share-report))
- Quick commerce is expected to take **37–47% of online supplement sales by FY31**, up from about **17% in FY26**. Protein and sports nutrition were **55%** of supplement sales on quick-commerce platforms in April 2026. (same source)
- Creatine: MuscleBlaze said its creatine sales **tripled** in the year before Feb 2024 ([NutraIngredients](https://www.nutraingredients.com/Article/2024/02/14/Mind-boggling-creatine-boom-seen-in-India-and-beyond-says-MuscleBlaze/)). By June 2026, creatine had passed whey as MuscleBlaze's **largest SKU by volume** over the past two years ([NutraIngredients](https://www.nutraingredients.com/Article/2026/06/22/creatine-chews-muscleblazes-new-launch-to-capture-lifestyle-cognitive-users/)).
- Trust is a real problem. A 2024 study found about **70% of 36** protein supplements sold in India were mislabelled ([ThePrint](https://theprint.in/health/70-of-36-popular-protein-supplements-sold-in-india-mislabeled-14-contain-toxins-says-new-study/2035264/)). A Nov 2025 study of 34 whey powders found **15 of 18** pharma-grade products failed a ±5% protein check ([MedBound Times](https://www.medboundtimes.com/diet-and-nutrition/pharma-protein-powders-india-quality-study)).
- Activewear's biggest player is large but slow. Decathlon Sports India's FY25 revenue was **₹4,133.10 crore**, up about 3.1%, with a **₹65 crore loss** ([Entrackr](https://entrackr.com/fintrackr/decathlon-india-reports-rs-65-cr-loss-in-fy25-as-compared-to-rs-197-cr-pat-in-fy24-10924195)).

**So what:** "Creatine-focused" is a framing problem, not a market problem. The threat to watch is quick commerce. Whether Blinkit, Zepto or Instamart orders earn CashKaro cashback is **unverified** (Ask CK).

---

## 3. Competitor teardowns

### 3.1 HealthKart (supplement marketplace)
- **Job and user:** buy supplements across brands with confidence. Gym-goers and wellness buyers. The app lets you "search for supplements by fitness goal" and has a fitness quiz and diet charts ([App Store IN](https://apps.apple.com/in/app/apple-store/id995933852)).
- **Home (web):** mega-menu (Sports Nutrition, Vitamins & Supplements, Ayurveda, Health Food, Fitness, Wellness), then six promo banners with codes, then a "Limited Time Price Drop!" carousel, then many collection blocks ([healthkart.com](https://www.healthkart.com/)). App home: unverified.
- **Trust:** "HealthKart assures 100% authenticity" ([App Store IN](https://apps.apple.com/in/app/apple-store/id995933852)). Homepage says "100% Original & Authentic" and "Tight control on sourcing and distribution" ([healthkart.com](https://www.healthkart.com/)). No independent audit found. Rated 4.5 from 25k ratings on iOS India ([App Store IN](https://apps.apple.com/in/app/apple-store/id995933852)).
- **Loyalty:** HK Cash on every purchase ([App Store IN](https://apps.apple.com/in/app/apple-store/id995933852)). HK Premium is ₹299 for 12 months (MRP ₹499): "Extra 3% discount on selected range", "Earn 2% HK Cash" ([HK Premium page](https://www.healthkart.com/sv/hk-premium-membership/SP-70247)). HK Cash on prepaid orders only, per a coupon site (unverified) ([Cashaly](https://www.cashaly.com/store/healthkart-coupons)).
- **Indian UX to copy:** savings in ₹: "You Save ₹1,395 on Combo"; struck-through MRP beside the price; banner code inside the badge: "Extra 5% Off | VITAL05" ([healthkart.com](https://www.healthkart.com/)).
- **Weak:** mixes "Rs." and "₹" in banners ([healthkart.com](https://www.healthkart.com/)). On CashKaro, the HealthKart page says app orders are **not** eligible, and contradicts itself in another block ([CashKaro HealthKart](https://cashkaro.com/stores/healthkart)). Cashback excludes amounts paid with HK Cash (same page).

### 3.2 MuscleBlaze (own-brand D2C)
- **Job and user:** buy MuscleBlaze products direct. Gym-goers from beginner to advanced ("Shop by Level") ([muscleblaze.com](https://muscleblaze.com/)).
- **Home (web):** promo carousel with codes ("Biozyme Range - Extra 5% Off, code: BIOX"), sale row, Best Sellers, Super Saver Stacks, "Shop by Level" (Beginner, Intermediate, Advanced), "Shop by Goal", then an "Authenticate your product" form ([muscleblaze.com](https://muscleblaze.com/)).
- **Trust:** code check in "#HXXXXXX format" on the homepage; links to "Check Authenticity", "Protein Lab Certificate" and Labdoor; strip says "Authenticity Guaranteed" ([muscleblaze.com](https://muscleblaze.com/)). Labdoor's own page notes its brand descriptions are provided by brands ([Labdoor](https://labdoor.com/muscleblaze)). MuscleBlaze also launched a home test kit for protein in 2022 ([FoodNavigator](https://www.foodnavigator.com/Article/2022/08/16/MuscleBlaze-develops-test-kit-for-consumers-to-verify-protein-powder-authenticity/)).
- **Loyalty:** "1 MB Cash = ₹1". MB Premium is ₹299 for 12 months; the page does not list the exact perks ([MB Premium](https://www.muscleblaze.com/sv/mb-premium-membership/SP-124271?navKey=VRNT-237131)). "Shop with us & earn MB Cash" ([muscleblaze.com](https://muscleblaze.com/)).
- **Indian UX to copy:** loyalty stated in rupees (1 MB Cash = ₹1); "You save ₹149 on Combo"; "Free Shaker worth Rs. 699" ([muscleblaze.com](https://muscleblaze.com/)).
- **Weak:** one brand only. "Shop by Goal" includes "Weight Loss", a health-claim zone GainKaro must avoid ([muscleblaze.com](https://muscleblaze.com/)). CashKaro pays 7% but only on the website, not the app; MB Cash payments are excluded ([CashKaro MuscleBlaze](https://cashkaro.com/stores/muscleblaze-coupon-codes)).

### 3.3 Cult.fit and cultsport
- **Job and user:** work out (gyms, group classes, home workouts, sports). Urban members. Tiers include cultpass ELITE, PRO, HOME and PLAY ([App Store IN](https://apps.apple.com/IN/app/id1217794588)).
- **Home:** a banner at the top shows your **level, points and streak** ([cult.fit support](https://support.cure.fit/support/solutions/articles/25000017895-how-can-i-level-up-)). Rest of home: unverified.
- **Trust:** 4.8 from 139k ratings on iOS India ([App Store IN](https://apps.apple.com/IN/app/id1217794588)). No product-authenticity angle.
- **Loyalty:** points for classes, sleep and steps; levels, streaks and shareable badges ([cult.fit support folder](https://support.cure.fit/support/solutions/folders/25000031010)). Cultpass LIVE in-app prices ₹999 monthly, ₹1,099 quarterly, ₹1,999 yearly as listed ([App Store IN](https://apps.apple.com/IN/app/id1217794588)).
- **Store:** cultsport sells sportswear, home workout gear, bicycles and nutraceuticals ([cult.fit support](https://support.cure.fit/support/solutions/articles/25000031515-what-is-cultsport-com-and-what-does-it-offer-)).
- **Indian UX to copy:** the status banner at the top of home.
- **Weak (for us):** CashKaro shows Cult.fit at **₹0.0** cashback, and the page contradicts itself on app orders ([CashKaro Cult.fit](https://cashkaro.com/stores/curefit-coupons)). Gym memberships are not a cashback category today.

### 3.4 HealthifyMe (Healthify)
- **Job and user:** track food and lose weight with AI and coaches. Indian-food loggers.
- **Home:** unverified.
- **Trust:** "Snap" photo logging; Ria AI coach; human coaching as a premium service; App Store editors cite "over 20,000 Indian foods" ([App Store IN](https://apps.apple.com/IN/app/id943712366)). 4.6 from 67k ratings on iOS India (same).
- **Loyalty:** subscriptions (Smart Plan from ₹499; Healthify+ ₹499 and ₹1,899 as in-app items). No streaks or rewards in the listing ([App Store IN](https://apps.apple.com/IN/app/id943712366)).
- **Indian UX to copy:** Indian-food-first data ([TechCrunch](https://techcrunch.com/2023/09/21/khosla-backed-healthifyme-introduces-ai-powered-image-recognition-for-indian-food)).
- **Weak:** iOS listing is English only ([App Store IN](https://apps.apple.com/IN/app/id943712366)). No shopping. It is a tracker, which GainKaro's plan rules out. User complaints about paywalls: unverified.

### 3.5 Amazon.in (fitness and supplements)
- **Job and user:** buy anything fast, including protein. Mass market.
- **Home / storefront:** seasonal. "Protein Week" with "Price Crash" deals and "up to 45% off" ([Amazon press, Mar 2026](https://press.aboutamazon.com/in/news/retail/2026/3/amazon-in-celebrates-protein-week-to-mark-world-protein-day-for-every-nutrition-goal)). Amazon Now delivers fast in parts of Delhi NCR, Mumbai and Bengaluru (same). A standing fitness storefront: unverified.
- **Trust:** brand language only ("the country's most trusted brands"). No third-party test claims in the release (same source).
- **Loyalty:** Subscribe & Save rewards exist, but one 2026 reward was not valid on Pay on Delivery ([DesiDime](https://www.desidime.com/deals/subscribe-save-reward-get-flat-50-back-on-each-of-next-3-deliveries)). Current S&S discount on protein: unverified.
- **Indian UX to copy:** named sale events ("Protein Week") that people wait for.
- **Weak:** no supplement-specific authenticity help in the sources found. Seller mix on marketplaces is why "Check your tub" needs an Amazon section.

### 3.6 Flipkart (fitness and supplements)
- **Job and user:** value shopping at scale. Mass market, strong in smaller towns.
- **Home / storefront:** a Health and Nutrition category plus official brand stores (MuscleBlaze, Optimum Nutrition, Nakpro, BigMuscles) ([Flipkart category](https://www.flipkart.com/health-and-supplements-clp-store)).
- **Trust:** "Products that are Flipkart Assured are checked rigorously for quality" and "tamper-proof packaging"; the MuscleBlaze store points buyers to the brand's own code check ([Flipkart MuscleBlaze store](https://www.flipkart.com/store/muscleblaze)).
- **Loyalty:** since 1 May 2025, only Plus (Silver, Gold) and BLACK members earn base SuperCoins. BLACK earns 5% up to 25 coins per order. BLACK costs ₹990 a year as an offer ([SuperCoin FAQ](https://www.flipkart.com/pages/supercoins-faq)).
- **Indian UX to copy:** vernacular. Flipkart has 11 Indian-language interfaces; vernacular users rose from 12% to 18% between Q4 2020 and Q4 2021 ([Business Standard](https://www.business-standard.com/article/companies/vernacular-language-users-share-on-flipkart-rises-18-this-year-121121601072_1.html)). Over 1.5 million users a day used a vernacular language ([exchange4media](https://www.exchange4media.com/marketing-news/over-15m-users-visit-flipkart-using-vernacular-language-every-day-jeyandran-venugopal-107374.html)). Both figures are old (2021).
- **Weak:** non-members lost base SuperCoins in 2025 ([SuperCoin FAQ](https://www.flipkart.com/pages/supercoins-faq)). "Assured" is self-declared.

### 3.7 Nykaa Wellness
- **Job and user:** beauty-led wellness shopping. Mostly women.
- **Home / storefront:** a Fitness & Recovery category lists about 1,706 sports nutrition products (search snippet of [Nykaa](https://www.nykaa.com/wellness/fitness-recovery/c/18696); page returned 403 to me, so unverified). Above the fold: unverified.
- **Deals:** "Pink Wellness Sale 2026" with up to 50% off on protein, collagen and multivitamins, brands incl. Oziva, Wellbeing Nutrition, HealthKart ([Nykaa blog](https://www.nykaa.com/beauty-blog/nykaa-pink-wellness-sale-2026)).
- **Trust:** unverified for supplements. Nykaa took a majority stake in Nudge Wellness to enter supplements ([BeautyMatter](https://beautymatter.com/articles/nykaa-acquires-a-majority-stake-in-nudge-wellness)).
- **Indian UX to copy:** named, branded sale events for women's wellness.
- **Weak:** fitness is a side category. Matches the "Ishita" persona, not the lifter.

### 3.8 Tata 1mg (supplements)
- **Job and user:** medicines, lab tests and consults; vitamins as an add-on. Families and chronic-care buyers.
- **Home:** unverified.
- **Trust:** the most detailed process of any player: "sourced from pharmaceutical companies and their authorized distributors"; air-conditioned warehouses at 25–30 °C ([1mg Authenticity](https://www.1mg.com/information/Authenticity-at-Tata-1mg)).
- **Loyalty:** Care Plan lists an "extra 4% discounts" ([1mg Care Plan](https://www.1mg.com/information/careplan-for-HDFC-card-holders)). Price and other terms conflict across sources: unverified.
- **Indian UX to copy:** explain authenticity as a **process** (where it comes from, how it's stored), not a badge.
- **Weak:** sports nutrition focus not found (unverified). Medicine-first.

### 3.9 CashKaro (the parent app)
- **Job and user:** earn cashback on any online purchase. Deal-savvy shoppers across categories.
- **Home:** unverified for the current app.
- **Trust:** "Extra Cashback on 1500 brands"; withdraw to bank, Amazon Pay or Flipkart gift cards; 4.4 from 83 ratings on iOS US ([App Store US](https://apps.apple.com/us/app/-/id1463033851)). CashKaro's blog claims "1.8Cr+ Users" (self-reported) ([CashKaro blog](https://cashkaro.com/blog/best-cashback-apps-to-save-money-in-india/168014)).
- **Loyalty:** "Refer friends & earn 10% of their Cashback for a lifetime!" ([App Store US](https://apps.apple.com/us/app/-/id1463033851)). Store pages show a timeline: "added in 5 Minutes", confirms "upto 45 days" ([CashKaro HealthKart](https://cashkaro.com/stores/healthkart)).
- **Indian UX to copy:** the cashback timeline cards; withdrawal to UPI/bank or gift cards.
- **Weak (and GainKaro's opening):** the listing names mobiles, fashion, groceries and more, but **not fitness** ([App Store US](https://apps.apple.com/us/app/-/id1463033851)). Store pages contradict themselves: HealthKart says app orders are both eligible and not ([CashKaro HealthKart](https://cashkaro.com/stores/healthkart)); Anytime Fitness has a "Flat 20% Cashback" title but "0%" in the body ([CashKaro Anytime Fitness](https://cashkaro.com/stores/anytime-fitness-india-coupons)); the sports-brand page heading says "+ 18% Cashback" while item amounts are about 6–8% ([CashKaro sports brands](https://cashkaro.com/brands/sports-brand)). A fitness app that shows the **cautious, consistent** value is a real difference.

### 3.10 GoPaisa (cashback rival)
- **Job and user:** same as CashKaro. Covers "1500 plus retailers and 200 plus categories"; bonus cashback on the first transaction; withdraw to bank or gift vouchers ([App Store US](https://apps.apple.com/us/app/-/id6497792350)).
- **Home / trust:** unverified. iOS shows 1.0 from 1 rating, too few to judge (same source).
- **Loyalty:** "GP Cashback" at 1:1 ([GoPaisa offer page](https://www.gopaisa.com/bonus-gopaisa-cashback-discount-offers/gopaisa-birthday-offer-on-myntra)); themed boosts like a Myntra "2x Cashback Week" (same).
- **Indian UX to copy:** time-boxed rate boosts ("2x week"), shown as a dated event.
- **Weak:** no fitness lens. Card and loan sign-ups dominate its offer pages ([GoPaisa cards](https://www.gopaisa.com/credit-cards-cashback-offers-coupons-deals/kiwi-rupay-credit-card-on-upi)).

### 3.11 Decathlon India
- **Job and user:** affordable sports gear and clothing for every sport. Families and beginners.
- **Home:** unverified. App offers "exclusive deals, discounts, free shipping, and coupons & vouchers" and in-store "Scan & Go" ([App Store IN](https://apps.apple.com/in/app/decathlon-online-shopping-app/id1387810949)).
- **Trust:** 4.8 from 242k ratings on iOS India; returns "via pickup, store, or self-ship with media proof" (same).
- **Loyalty:** Sporty Rewards points earn only on purchases in Decathlon stores in India ([Decathlon support](https://www.decathlon.in/support/565/earn-points-purchases-made-decathlon-stores-outside-country)).
- **Indian UX to copy:** easy returns stated plainly in the listing.
- **Weak (for us):** **internal:** CashKaro pays about ₹4 on Decathlon (PLAN.md). Low payout makes it a weak cashback store.

### 3.12 Fitpass
- **Job and user:** one membership for many gyms. Urban, corporate.
- **Home:** unverified. App flow: "Browse gyms, classes, and online sessions via the app" ([FITPASS 360](https://fitpass.co.in/membership/fitpass-360)).
- **Pricing:** FITPASS 360 ₹2,999 a month, ₹7,999 a quarter, ₹24,999 a year; claims "12k+ premium gyms" in "150+ cities" (same).
- **Trust:** network claims conflict: the App Store says 7500+ gyms in 40+ cities ([App Store](https://apps.apple.com/ms/app/id1049745078)).
- **Indian UX to copy:** per-month price shown next to long plans ("₹2,083/month") ([FITPASS 360](https://fitpass.co.in/membership/fitpass-360)).
- **Weak (for us):** CashKaro rate for Fitpass: unverified. Gym memberships look non-viable for cashback today (see Cult.fit, Anytime Fitness).

### 3.13 Boldfit
- **Job and user:** cheap fitness accessories, apparel and some supplements. Budget buyers. 400+ SKUs; accessories are the biggest revenue line ([Indian Startup Times](https://www.indianstartuptimes.com/?p=29249)).
- **Scale:** FY25 revenue reported at ₹305.1 crore, up 118% (no primary filing seen; unverified) (same). Raised about ₹400 crore from Bharat Value Fund for retail expansion ([Inc42](https://inc42.com/buzz/d2c-brand-boldfit-raises-₹400-cr-from-bharat-value-fund-for-retail-expansion/)).
- **Home, trust, loyalty:** unverified.
- **Weak (for us):** CashKaro rate: unverified. Mostly sold on marketplaces (unverified).

### 3.14 Myprotein India
- **Job and user:** buy a global sports-nutrition brand online. Lifters who compare value.
- **Home (product page header):** "Exclusive offers on the APP", "30-day returns on all orders", "Ships in 24 hours", "extra 10% off + free delivery on your first order" ([Myprotein IN](https://www.myprotein.co.in/p/sports-nutrition/myprotein-x-keventers/15827552)).
- **Trust:** Impact Whey has a scratch code ("12 digit code") per search snippets (unverified on the page I read). Informed Sport logos per a syndicated guide ([inkl](https://www.inkl.com/news/myprotein-discount-codes-how-to-get-15-off-in-september-2025)).
- **Loyalty:** "Refer a friend" link; no loyalty scheme found ([Myprotein IN](https://www.myprotein.co.in/p/sports-nutrition/myprotein-x-keventers/15827552)).
- **Indian UX to copy:** **unit price per kg** ("₹3,699.00/kg") and savings in ₹ ("Save ₹1,300.00") (same).
- **Weak:** COD not in its listed payment methods (same). **Internal:** CashKaro pays 0% today (PLAN.md). Coupon sites show wild codes ("50% off") (unverified) ([WeThrift](https://www.wethrift.com/my-protein-india)).

### 3.15 Nutrabay (multi-brand supplement store)
- **Job and user:** buy authentic imported and Indian supplements. Serious lifters. "5000+" products ([App Store US](https://apps.apple.com/us/app/-/id1583551779)).
- **Trust:** "100% Original products sourced directly from the top brands!"; post-delivery verification by scratch code; neck band and vacuum seal on jars ([Nutrabay authenticity](https://nutrabay.com/authenticity/)). A June 2025 Trustpilot review alleges fakes (one review, not proof) ([Trustpilot](https://au.trustpilot.com/review/nutrabay.com)).
- **Loyalty:** "Nutrabay FitClub Loyalty Program: earn coins on every purchase" ([App Store US](https://apps.apple.com/us/app/-/id1583551779)).
- **Indian UX to copy:** COD and EMI listed up front (same).
- **Weak (for us):** **internal:** headline "up to 9%" but 0% on ON (PLAN.md). App-order cashback: unverified.

### 3.16 Buyhatke (price history)
- **Job:** "is this a good price?" Price graph and target-price alerts ([App Store](https://apps.apple.com/us/app/-/id895452619)). Chrome extension lists 300,000 users ([Chrome Web Store](https://chromewebstore.google.com/detail/buyhatke-price-history-tr/ojplmecpdpgccookcobabopnaifgidhf?hl=en-US)).
- **Weak (for us):** needs stored prices. GainKaro rules them out, so we cannot copy this.

### 3.17 DesiDime (deal community)
- **Job:** crowd-sourced deals with votes. Claims "1,200,000+ members" ([DesiDime about](https://desidime.com/about)). Has a protein-powders group ([DesiDime](https://www.desidime.com/groups/protein-powders)).
- **Weak (for us):** expired deals and noise; needs moderation. Good channel, not a model to copy.

---

## 4. Comparison table

"Unv." = unverified. Ratings are iOS App Store, country as linked above.

| App | Core job | Above the fold | Trust device | Loyalty / deals | Indian UX worth copying | Main weakness |
|---|---|---|---|---|---|---|
| HealthKart | Multi-brand supplements | Promo banners with codes, price-drop carousel (web) | "100% authenticity" (self-claimed); 4.5 / 25k | HK Cash; HK Premium ₹299 (2% HK Cash) | "You Save ₹1,395"; code in badge | App orders not eligible on CashKaro |
| MuscleBlaze | Own-brand supplements | Code banners, Shop by Level/Goal, Authenticate form (web) | Code check, lab certificate, Labdoor link | 1 MB Cash = ₹1; Premium ₹299 | Loyalty in ₹; Shop by Level | One brand; "Weight Loss" goal tab |
| Cult.fit | Gyms, classes, home workouts | Level, points, streak banner | 4.8 / 139k | Points, levels, streaks, badges | Status banner on home | 0% on CashKaro |
| HealthifyMe | Diet tracking, coaching | Unv. | AI food recognition; 4.6 / 67k | Subscriptions | Indian-food data | English only (iOS); no commerce |
| Amazon.in | Buy anything fast | Seasonal Protein Week | Brand language only | Price Crash; S&S rewards | Named sale events | No supplement authenticity help found |
| Flipkart | Value shopping | Brand official stores | "Flipkart Assured" | SuperCoins (members only since May 2025) | 11 Indian languages | Non-members lost base coins |
| Nykaa Wellness | Beauty-led wellness | Unv. | Unv. | Pink Wellness Sale | Branded sale events | Fitness is a side category |
| Tata 1mg | Medicines, vitamins | Unv. | Sourcing + storage process | Care Plan extra 4% | Authenticity as a process | Not sports-nutrition-led (unv.) |
| CashKaro | Cashback on anything | Unv. | 1500 brands; 4.4 / 83 (US) | 10% lifetime referral | Timeline cards; UPI/GV withdraw | No fitness lens; contradictory store pages |
| GoPaisa | Cashback on anything | Unv. | 1.0 / 1 (US) | First-order bonus; "2x week" | Dated rate boosts | No fitness lens |
| Decathlon | Sports gear for all | Unv. | 4.8 / 242k; easy returns | Sporty Rewards (in-store only) | Returns stated plainly | ~₹4 cashback (internal) |
| Fitpass | Multi-gym pass | Unv. | Conflicting network claims | Plans ₹2,999/month up | Per-month price on long plans | Not a cashback category today (unv.) |
| Boldfit | Budget accessories | Unv. | Unv. | Unv. | Unv. | CashKaro rate unv. |
| Myprotein IN | Global brand direct | App-offer and returns banners | Scratch code (unv.); Informed Sport | App-only offers; referral | ₹/kg unit price; "Save ₹" | 0% on CashKaro (internal); no COD |
| Nutrabay | Multi-brand supplements | Unv. | Scratch code, neck band, seal | FitClub coins | COD and EMI up front | 0% on ON (internal) |
| Buyhatke | Price history | Unv. | Price graph | Price alerts | Lowest-price graph | Needs stored prices |
| DesiDime | Deal community | Unv. | Member votes | Community "dimes" | Protein deals group | Noisy, expiring deals |

---

## 5. Three broader propositions for GainKaro

All three run on the CashKaro affiliate API (stores and cashback rates by category). None stores prices. None makes health claims: no body goals ("weight loss", "lean"), only activities and categories.

**Constraint that applies to all three:** the README says the mini-app API lists **no gear or activewear stores today**. CashKaro's website does list Adidas and Puma ([CashKaro sports brands](https://cashkaro.com/brands/sports-brand)) and Noise ([CashKaro Noise](https://cashkaro.com/stores/gonoise-coupons)). Mapping those into the mini-app key is the single ask that unlocks breadth.

### A. Fitness spend hub
- **Pitch:** "Everything you buy to train, and which store pays you most for it today."
- **For:** the monthly supplement buyer (Kabir) who also buys shoes, clothes and a watch, plus CashKaro users who shop fitness.
- **Home modules:**
  1. Fitness savings banner: "₹X back from fitness · ₹Y pending, expected by [date]" with the ₹250 bar.
  2. Category tiles: Supplements, Activewear and shoes, Gear, Wearables, Health food, Wellness. Each shows "highest live rate" and the store.
  3. Where to buy [brand]: supplement and sportswear brands, per-brand rate rows, 0% shown as 0%.
  4. Sales on now and coming up: announced sales only, dated, with a source.
  5. Tools: ₹/g calculator, Check your tub.
- **Why open it instead of CashKaro:** CashKaro is a 1,500-store generalist with no fitness section in its listing. GainKaro gives one fitness view, brand-level rates and consistent cautious values where CashKaro pages contradict themselves.
- **Risks:** looks like a filtered CashKaro if the tools are weak. Breadth depends on the API mapping. Activewear, gear and wearables are bought rarely. Cannibalises CashKaro unless the holdout proves lift.

### B. Kit for your activity
- **Pitch:** "Starting the gym, running, yoga or home workouts? Here's the usual kit and where it pays most to buy each piece."
- **For:** beginners (Aarav, Neha, Ishita) who don't know what to buy.
- **Home modules:**
  1. Activity picker: Gym, Running, Yoga, Home workout, Cycling, Racquet sports.
  2. Level toggle: Starting out / Upgrading (pattern from MuscleBlaze "Shop by Level").
  3. Kit checklist per activity: **gear categories only** (shoes, mat, shaker, bottle, band, tracker). Each row shows the highest live rate for that category.
  4. Sales coming up for the stores on your list.
  5. Earnings bar and Check your tub (for anyone buying supplements).
- **Why open it instead of CashKaro:** CashKaro tells you where to shop, not what to buy. Brand apps only show their own range.
- **Risks:** kit lists need upkeep and sources. Any supplement on a checklist reads as advice, so supplements stay off the lists. Low repeat use after the first kit. Needs the gear and activewear stores in the API.

### C. My fitness regulars
- **Pitch:** "Save what you buy every month. See where it pays most today, and when the next sale is."
- **For:** the repeat buyer (Kabir) and the existing CashKaro deal hunter (Sameer).
- **Home modules:**
  1. My regulars: saved brands and product types (kept on the phone), each with today's highest per-brand rate.
  2. Rate changes since your last visit (e.g. "MuscleBlaze 7% → 5%"), worked out on the phone from the last rates seen.
  3. Next announced sale for your stores, dated, with an opt-in alert.
  4. Fitness savings ledger: earned, pending, expected-by dates.
  5. Tools: ₹/g calculator, Check your tub.
- **Why open it instead of CashKaro:** it is about your brands, not 1,500 stores. It tells you when your rate moved.
- **Risks:** users must set up a list first. PLAN.md moved restock prompts to LATER because people buy at sales, not on schedule. Push alerts on rate changes need a server job, which the plan doesn't fund (on-open only at first). Smaller audience.

---

## 6. Recommendation and board story

**Recommend A, the fitness spend hub, with C's "My regulars" and savings ledger as the reason to come back.** Launch with supplements and wellness (the API has them). Add activewear, shoes, gear and wearables as CashKaro maps those stores into the mini-app key. Keep B's activity picker as a later module once gear is in.

Why A + C and not B: A answers "too narrow" on day one of the pitch. C answers "why not CashKaro" every time the user opens the app. B depends most on gear data we don't have yet and on content that drifts toward advice.

### Board story (5 bullets)
1. **The market is big and moving online.** Supplements were $5.3B in FY26, heading to $8.5–10B by FY31, with online rising from about 24% to about half ([Open/Redseer](https://openthemagazine.com/business/indias-supplements-market-could-nearly-double-digital-first-brands-want-a-bigger-share-report)). Supplements are the anchor, not the ceiling.
2. **Buyers face two gaps: trust and clarity.** About 70% of 36 tested protein products were mislabelled ([ThePrint](https://theprint.in/health/70-of-36-popular-protein-supplements-sold-in-india-mislabeled-14-contain-toxins-says-new-study/2035264/)). Even CashKaro's own fitness store pages contradict themselves on rates and app orders ([HealthKart](https://cashkaro.com/stores/healthkart), [Anytime Fitness](https://cashkaro.com/stores/anytime-fitness-india-coupons)).
3. **GainKaro becomes the fitness spend hub.** Supplements today; activewear, shoes, gear and wearables next. Per-brand rates, 0% shown as 0%, brand's own authenticity checks, and a fitness-only savings ledger.
4. **Same rates, different job.** CashKaro is a generalist. GainKaro is the fitness lens and the tools, and it recruits new-to-CashKaro users through gyms, trainers and fitness communities. To beat CashKaro on money too, we ask for time-boxed GainKaro rate boosts (Ask CK).
5. **The downside is capped.** The day-90 kill rule stands: if tracked buyers and the holdout don't show lift, the tools fold into the CashKaro app as a fitness hub. Nothing built is wasted.

**Asks to put in front of the board:** (1) map gear, activewear and wearable stores into the mini-app key; (2) confirm whether quick-commerce orders (Blinkit, Zepto, Instamart) can earn cashback; (3) a budget line for time-boxed GainKaro-only rate boosts.

---

## 7. Ten UI/UX patterns from Indian apps to adopt

| # | Pattern | From | How GainKaro uses it |
|---|---|---|---|
| 1 | **Savings in ₹, not %.** "You Save ₹1,395 on Combo"; "Save ₹1,300.00" | HealthKart ([site](https://www.healthkart.com/)); Myprotein IN ([page](https://www.myprotein.co.in/p/sports-nutrition/myprotein-x-keventers/15827552)) | Lead with "about ₹294 back (est.)"; the % rate is secondary text |
| 2 | **Unit price next to the price.** "₹3,699.00/kg" | Myprotein IN ([page](https://www.myprotein.co.in/p/sports-nutrition/myprotein-x-keventers/15827552)) | ₹/g "per label claim" on every calculator row |
| 3 | **Rewards stated in rupees.** "1 MB Cash = ₹1" | MuscleBlaze ([page](https://www.muscleblaze.com/sv/mb-premium-membership/SP-124271?navKey=VRNT-237131)) | No points or coins. Every balance is exact ₹ (via `money.ts`) |
| 4 | **Coupon code inside the offer badge.** "Extra 5% Off \| VITAL05" | HealthKart ([site](https://www.healthkart.com/)) | Store cards show the code plus "Cashback still applies: yes / no / not confirmed" |
| 5 | **Authenticity check on the home screen.** "Authenticate your product" form; "Verify your Nutrabay Product" | MuscleBlaze ([site](https://muscleblaze.com/)); Nutrabay ([page](https://nutrabay.com/authenticity/)) | "Check your tub" tile above the fold, linking to the brand's own check |
| 6 | **Trust strip of short promises.** "100% Safe & Secure Payments · Free Shipping · earn MB Cash · Authenticity Guaranteed" | MuscleBlaze ([site](https://muscleblaze.com/)) | "Tracked by CashKaro · Withdraw to UPI · 0% shown as 0%" (only promises we can keep) |
| 7 | **Cashback timeline cards** ("added in 5 Minutes", "upto 45 days"), with a clear app-order and COD row | CashKaro ([HealthKart page](https://cashkaro.com/stores/healthkart)); COD up front from Nutrabay ([App Store](https://apps.apple.com/us/app/-/id1583551779)) | Expected-by date on every pending order; per store "App orders count: yes/no" and "COD orders count: yes/no/not confirmed". COD was about 72% of Meesho's shipped orders in H1 FY26 (reported; figures vary) ([INDmoney](https://www.indmoney.com/blog/ipo/meesho-ipo-aws-dispute-cod-risk-losses)) |
| 8 | **Status banner at the top of home** (level, points, streak) | Cult.fit ([support](https://support.cure.fit/support/solutions/articles/25000017895-how-can-i-level-up-)) | Fitness savings banner with the ₹250 bar. No buying streaks |
| 9 | **Named sale events people wait for.** "Protein Week", "Price Crash"; "Pink Wellness Sale" | Amazon.in ([press](https://press.aboutamazon.com/in/news/retail/2026/3/amazon-in-celebrates-protein-week-to-mark-world-protein-day-for-every-nutrition-goal)); Nykaa ([blog](https://www.nykaa.com/beauty-blog/nykaa-pink-wellness-sale-2026)) | Sale calendar of announced sales with dates and source links; opt-in alerts; no countdown timers |
| 10 | **Vernacular interface** (11 Indian languages; Hindi adoption about 20% on Meesho, per an undated report) | Flipkart ([Business Standard](https://www.business-standard.com/article/companies/vernacular-language-users-share-on-flipkart-rises-18-this-year-121121601072_1.html)); Meesho ([Indian Television](https://indiantelevision.com/mam/meesho-to-strengthen-its-presence-in-the-regional-markets/)) | Hindi share text and pushes at launch; Hindi UI as the first post-launch language |

**Patterns not to copy:** mixed "Rs." and "₹" in one screen (HealthKart, MuscleBlaze banners); "Shop by Goal: Weight Loss" (health claim); price graphs (need stored prices); SEO titles that promise a rate the page doesn't pay (CashKaro Anytime Fitness).
