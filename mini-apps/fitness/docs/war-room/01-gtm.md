# 01 — Go-to-market and growth plan

Role: GTM & Growth Strategist. Written 27 Nov 2026. Builds on `00-research-and-personas.md` (persona names P1–P6 below refer to that file).

How to read this: **Estimate** means a number I worked out from stated assumptions, not data. **Assumption** means something we have not confirmed. **Ask** means something we need from a CashKaro team. The app's brand name is not chosen yet, so this file says "the app".

---

## 1. My positions (the short version)

1. **Launch into the New Year gym rush, then ride the Republic Day sales.** If the 4-week MVP is ready around 25 Dec, run a closed beta from 26 Dec to 4 Jan, launch publicly on **Mon 4 Jan 2027** (date is a proposal), and treat Amazon/Flipkart's Republic Day sales (13–19 Jan in 2025, 16–17 Jan start in 2026, per [Digit](https://www.digit.in/news/general/amazon-announces-great-republic-day-sale-starting-from-january-13-deals-on-phones-and-more.html) and [Telangana Today](https://telanganatoday.com/amazon-indias-great-republic-day-sale-2026-begins-on-january-16)) as the second wave. January is when gym sign-ups and first-time supplement buys peak. **Assumption:** Indian gyms show the same January spike as gyms elsewhere; I found no Indian data. If we miss January, the next natural window is the March "summer shred" season, not a random date.
2. **Our one sharp message is "rupees per gram, after cashback, from a seller you can trust."** It comes straight from Kabir (P2), it beats every competitor in section 7 of the research, and it turns into a shareable image. Everything in GTM points at this. It also means the 30-product curated price list in Firestore is a GTM requirement, not a nice-to-have. Without it, we are one more cashback app with lower rates than Zingoy on some stores.
3. **CashKaro already has a referral engine, so we should not build our own.** CashKaro pays referrers **10% of a friend's cashback for life** ([CashKaro blog](https://cashkaro.com/blog/earn-unlimited-with-refer-and-earn-from-cashkaro/1210)), and the signup call our app already uses (`/signupV1`) has a `referral_user` field that Cards.xtra sends as `null` (`docs/api-reference.md`, #5). If CashKaro confirms that this field credits the referrer, creator codes, gym-buddy invites and share cards all run on CashKaro's money with zero budget from us. **This is the single most important Ask in this file.**
4. **The CashKaro base is the fastest channel but the worst one to judge success on.** It will deliver the most installs in week 1 (**estimate:** 8,000–15,000 in 90 days), but most of them are Sameer (P6), who already buys through CashKaro. Our headline metric must be **new-to-CashKaro users with a tracked order**. CashKaro cross-promotion is fuel, not the goal.
5. **Trainers are our distribution, not influencers with big follower counts.** One trainer like Vikram (P5) shapes 15–25 clients' purchases. 50 small trainer-creators from EarnKaro, each with a shareable "stack page", beat one 500K-follower influencer. And they cost nothing if referral attribution works.
6. **Own the empty slot: the first trusted supplement-deals channel.** The research found no known supplement-only deals channel on Telegram or WhatsApp. We can start one in week 1 of the build, before the app exists, and it becomes our waitlist.
7. **Be honest about numbers. K-factor (viral coefficient) will be around 0.1–0.3, not above 1.** Deal apps don't go viral on their own. Loops make each channel go 10–30% further; channels still do the heavy lifting. **Estimate:** 20,000–40,000 installs and 2,500–5,000 users with a tracked order in the first 90 days, with zero paid spend.
8. **Cashback confirmation takes 45–60 days for fitness stores. Plan the story around that.** January buyers see "confirmed" money around late February to March. The "I actually got paid" proof (the most persuasive thing a cashback app can show) only becomes available in month 2–3. Until then we sell the tools and the trust, not payouts.

---

## 2. Who we go after, in order

From the research priority, mapped to channels:

| Order | Persona | Why now | Main channel | What hooks them |
|---|---|---|---|---|
| 1 | **Kabir (P2), serious lifter** | ₹250+ cashback on one 2 kg order, monthly buying cycle, writes the Reddit posts | Reddit (earned, not spammed), Telegram deals channel, CashKaro SEO pages | ₹/g after cashback, restock reminder, sale alerts |
| 2 | **Vikram (P5), trainer-creator** | Each one brings 15–25 buyers | EarnKaro creator team, direct outreach to gyms | Stack page with his link, referral earnings, fewer repeat WhatsApp questions |
| 3 | **Aarav (P1), hostel beginner** | Biggest volume, Tier-2 growth | Through Vikram, Hindi YouTube/Instagram creators, WhatsApp forwards | "Cheapest genuine protein", "how to check it's real", progress bar to ₹250 |
| 4 | **Ishita (P4), women's fitness** | Under-served, gym-bro tone everywhere | Instagram creators (women trainers), a "pink tax" content series | Price-per-gram that shows the "for her" premium, plant/lactose-free filters |
| 5 | **Neha (P3), home workout** | Seasonal, big tickets | CashKaro push before Amazon/Flipkart/Decathlon sales | Home gym kits by budget |
| 6 | **Sameer (P6), CashKaro deal hunter** | Cheapest to get, least new value | CashKaro push, email, in-app banner | A fitness-only bonus, if a store or CashKaro funds it |

---

## 3. Launch sequence

### 3a. Pre-launch (build weeks 1–4: 30 Nov to 25 Dec 2026)

The founder's time is the budget. **Estimate:** 6–8 hours a week on GTM during the build, on top of design work.

**Week 1 (30 Nov – 6 Dec): unblock and claim**
- **Confirm the API blocker** (fitness store list with live rates). If it fails, nothing below matters. Owner: founder with the CashKaro mini-app team.
- **Send the Asks list (section 10)** to the CashKaro CRM, SEO, EarnKaro and partnerships teams. Get a named owner and a yes/no on each by end of week 2.
- **Decide the Play Store publisher account.** Publish under CashKaro's existing organisation developer account, not a new personal one. Two reasons. (1) New personal accounts must run a closed test with at least 12 testers for 14 straight days before going public ([Google Play help](https://support.google.com/googleplay/android-developer/answer/14151465)). That alone could push the launch past the Republic Day sales. Secondary sources say organisation accounts are exempt, but Google doesn't say so on that page. Confirm in the Play Console. (2) "CashKaro" as the developer name on the listing is a trust signal for Aarav and Sameer.
- **Claim handles** on Instagram, YouTube, X, Telegram and a WhatsApp Channel once the name is chosen.
- **Start the Telegram channel and WhatsApp Channel** (working title "Protein Deals by [app]"). Post 1–2 real fitness deals a day using live CashKaro offers. This is our waitlist. Target **500–1,500 members by launch** (**estimate**).
- **Run 10–15 user calls** (the research's validation ask). Recruit them from the channel, from Reddit DMs, and by asking at 2–3 gyms.

**Week 2 (7–13 Dec): recruit founding trainers**
- With the EarnKaro team, shortlist **80 fitness creators**: trainers and nutrition coaches with 5K–100K followers, preferably Tier 1/2, Hindi and English, at least 15 women. Aim to sign **50 founding trainers**.
- Offer: early access, a personal stack page in the app, a "Founding Trainer" badge, CashKaro referral earnings on every client who signs up with their code (if the Ask is confirmed), and first look at launch-week store bonuses.
- Send them a one-page brief: post with #ad at the start, **no health or medical claims**, no calling any brand fake, and state a qualification only when giving nutrition advice (ASCI rules, research section 6). The advertiser is responsible for compliance, so keep a record that each creator received the brief.

**Week 3 (14–20 Dec): build the content bank**
- Publish **"Rupees per gram index, January 2027" v1** on the CashKaro blog (Ask): 30 products, ₹/g at list price, ₹/g after cashback per store, date-stamped. This one page feeds Reddit, SEO, creators and the app's share cards.
- Make 20 short assets: 8 reels/shorts scripts for creators, 6 carousels, 6 Telegram/WhatsApp templates. Hindi versions for at least half.
- Write the Play Store listing in English and Hindi (section 6).
- Pitch the **store launch bonuses** to MuscleBlaze, Nutrabay, Hyugalife and HealthKart (section 8).

**Week 4 (21–25 Dec): closed beta**
- Closed beta on Play (internal or closed track) with **150–300 users**: the 50 founding trainers, the most active Telegram members, CashKaro staff who lift.
- Must-check before public launch: every click-out opens the browser (not the store's app; research position 3), a test order shows up as "pending" in CashKaro orders, the share card deep link lands on the right screen, and push works.

### 3b. Launch week (proposal: Mon 4 Jan to Sun 10 Jan 2027)

| Day | What happens | Owner |
|---|---|---|
| Mon (Day 0) | Play Store goes public. Telegram/WhatsApp channel gets the link first ("you were first"). Founding trainers get a "go" message. | Founder |
| Mon–Wed | **Trainer window:** 50 trainers post within the same 72 hours (a reel or story with their code and stack page). Bunching them creates the "everyone at my gym is talking about this" effect. | EarnKaro team + trainers |
| Tue | CashKaro push + email to the fitness segment (section 4). In-app banner on CashKaro's fitness store pages. | CashKaro CRM (Ask) |
| Wed | Reddit post on r/IndianFitness: the ₹/g index as a data post, with the founder's affiliation stated in the first line. Check each sub's self-promotion rules first; if links aren't allowed, post the table only. | Founder |
| Thu | "New Year stack under ₹3,000" content drop for Aarav, "home gym under ₹5,000" for Neha. | Content |
| Fri–Sun | Fix whatever broke. Reply to every Play Store review in 24 hours. Daily metrics check (section 9). | Founder + Claude |

**Launch-week targets (estimates):** 5,000–10,000 installs, 35–45% of installs log in, 20–30% of installs make a click-out, 300–800 tracked orders (pending) by Day 14.

### 3c. First 90 days

**Month 1 (January): launch and Republic Day**
- Week 2: **Republic Day sale tracker** in the app and the channel: which fitness products are actually cheaper per gram during Amazon/Flipkart sales vs brand sites with higher cashback. Run the push 2 days before the sale starts. Exact 2027 dates aren't announced yet; 2025 and 2026 sales started between 13 and 17 Jan.
- Weekly "Deal Drop" every Friday evening (push + channel), capped at one marketing push a week in month 1.
- Trainer leaderboard (private, sent to the trainers only): signups and tracked orders per trainer. Top 10 get first access to February store bonuses.

**Month 2 (February): loops and the second audience**
- Turn on the **gym-buddy invite** (section 5, loop 3) if the referral Ask is confirmed.
- Launch the **"pink tax" series** for Ishita (P4): ₹/g of "for her" products vs regular ones, with numbers and without naming any brand as bad. Recruit 10 more women trainers.
- First **restock reminders** go out to January buyers of 1 kg tubs (they run out in about a month).
- Valentine's/couple angle: "gym partner stack" (cheap, low priority).

**Month 3 (March): proof and the summer cut**
- First cashback confirmations from January orders arrive (45–60 days). Start the **"I got ₹X back" receipt card** (loop 5) and a "first withdrawal" push to everyone who crosses ₹250.
- "Summer shred" season content: whey isolate, creatine, home cardio gear for Neha.
- Holi and end-of-financial-year sales. **Assumption:** some brand sites run March sales; check each store's history.
- Day-90 review: keep, fix or kill each channel using the thresholds in section 9.

---

## 4. Using the CashKaro user base (without just moving users from one CashKaro app to another)

**Target segment (Ask to CashKaro CRM):** CashKaro users who clicked out to or ordered from MuscleBlaze, HealthKart, Nutrabay, Hyugalife, MuscleTech, Bigmuscles, MyFitFuel, Decathlon or Cult.fit in the last 12 months, plus users of the Amazon/Flipkart "sports" or "nutrition" categories if CashKaro can see category data. **Assumption:** this is 2–4% of CashKaro's active users. CashKaro's last public user count is about 25 million registered users, of uncertain date ([Outlook Business](https://www.outlookbusiness.com/news/cashkaro-expects-profitability-in-2-years-to-grow-user-base-to-100-million-in-3-years)), so the segment might be 300,000–800,000 people, most of them inactive.

**Touchpoints, in order of expected value:**

| Touchpoint | Message | Estimate |
|---|---|---|
| Banner on CashKaro's fitness store pages (app and web) | "Comparing protein? See ₹ per gram after cashback in [app]" | Highest intent. Persistent, not one-off |
| Push to the segment, launch day + 2 days before Republic Day sale | "Your protein is cheaper per gram on the brand site, plus cashback. See the numbers." | 300K pushed × 1.5% open-to-click × 30% install ≈ 1,350 per push |
| Email to the segment | ₹/g index table + "get the app" | 300K × 15% open × 3% click × 30% install ≈ 400 per email |
| CashKaro post-purchase screen for a fitness store order | "Your tub runs out in about 8 weeks. Get a reminder in [app]." | Low volume, highest retention value |

**Total from the CashKaro base in 90 days (estimate):** 8,000–15,000 installs.

**Guardrails:**
- Report **new-to-CashKaro signups** separately from existing CashKaro users logging in. **Estimate:** existing CashKaro users will be 50–70% of installs in month 1. The goal is to bring that under 50% by month 3 as creators and SEO grow.
- Measure whether CashKaro users who install our app shop **more** fitness orders than a matched group who don't (Ask: a simple holdout of 10% of the segment that gets no push). If they just move their existing orders to us, CashKaro gains nothing, and we should say so.

---

## 5. Growth loops built into the product

A loop means one user's action brings in the next user without new spend. Each loop below lists the trigger, the share, what the receiver sees, and the honest expected effect.

**Deep links without a new vendor.** Firebase Dynamic Links shut down on 25 Aug 2025 ([Firebase FAQ](https://firebase.google.com/support/dynamic-links-faq)). Our replacement uses only Google/Firebase: (1) share links point to a small page on **Firebase Hosting** (part of Firebase, so within the "Firebase only" rule) that shows a preview and opens the app through Android App Links if installed; (2) otherwise it sends users to the Play Store with a `referrer=` parameter carrying the creator code or share id; (3) the app reads that on first launch through the Play Install Referrer (Expo's `expo-application` exposes this on Android). The software lead should confirm this approach.

### Loop 1: The "₹ per gram" share card (main loop, for Kabir and Aarav)
- **Trigger:** a user compares 2–4 proteins or creatines in the price-per-gram tool.
- **Share:** one tap makes an image card: product, ₹/g at list price, ₹/g after cashback per store, the "checked on" date, and "powered by CashKaro". It goes to WhatsApp, Instagram stories or a gym group.
- **Receiver:** sees the same comparison (web preview, then the app), with today's live cashback rates. A stale price shows its date. It must never look current when it isn't.
- **Why it spreads:** in a gym group, "which whey is cheapest?" gets asked every week. A number answers it better than an opinion.
- **Estimate:** 8–12% of comparing users share; each share gets 2–4 installs per 100 views. That adds roughly 0.05–0.1 to K.

### Loop 2: Trainer stack pages (for Vikram, reaching Aarav)
- **Trigger:** a trainer builds "Vikram's Beginner Stack" (whey + creatine + multivitamin) in the stack builder and gets a public link.
- **Share:** the trainer pins it in his Instagram bio, sends it on WhatsApp whenever a client asks, and prints a QR code for the gym desk.
- **Receiver:** sees the stack, total cost after cashback, where to buy each item genuinely, and installs with the trainer's code. Framing must be "what Vikram uses and recommends buying together", not a health prescription (research section 6).
- **Why it spreads:** the trainer saves time and, if the referral Ask works, earns 10% of each client's cashback for life through CashKaro's existing referral program.
- **Estimate:** 50 founding trainers; about half stay active; each active trainer brings 20–60 installs in 90 days. Total **500–1,500 installs**, but the highest-quality ones (clients buy on the trainer's word).

### Loop 3: Gym-buddy invite (for everyone, built on CashKaro referrals)
- **Trigger:** after a user's first tracked order, or when they see "₹180 of ₹250 to your first withdrawal".
- **Share:** "Invite your gym buddy: they get CashKaro's signup bonus, you earn 10% of their cashback for life." Both amounts come from CashKaro's existing program (the CashKaro blog shows a ₹30 code bonus, [source](https://cashkaro.com/blog/cashkaro-referral-code/167180); a ₹60 figure also appears elsewhere. Read the live value, never hardcode it).
- **Receiver:** installs with the code filled in automatically through the install referrer.
- **Why it spreads:** it speaks to Aarav's ₹250 problem. Referral earnings help him reach the threshold sooner.
- **Hard dependency:** CashKaro confirms that `referral_user` in `/signupV1` credits the referrer for signups from our app. If not, we drop this loop rather than fake it.
- **Estimate:** 5–10% of users with a tracked order invite someone; 25–35% of invites convert. That adds about 0.02–0.05 to K.

### Loop 4: Deal alerts that get forwarded (for Kabir, Sameer, Neha)
- **Trigger:** price-drop alert on a saved product, a store's cashback going up, or a sale starting.
- **Share:** each alert screen has "Send to gym group" with a ready-made WhatsApp message (deal, ₹/g after cashback, link).
- **Plus the owned channels** (Telegram and WhatsApp Channel) that post the same alerts. Every post links into the app, so the channel becomes an install source.
- **Why it spreads:** deal forwarding is already a habit in Indian WhatsApp groups. We just make our version the most useful one.
- **Estimate:** channels grow to 5,000–15,000 members by day 90; 2–5% of members install each month.

### Loop 5: Restock reminder and the "I got paid" receipt (retention that also spreads)
- **Trigger:** after a tracked order, ask one question: "How big was the tub?" Then remind at about 80% of the expected run-out time (2 kg at one scoop a day lasts about 2 months; research position 5).
- **Share:** after a withdrawal, offer a receipt card: "Got ₹612 back on my supplements since January". The number must be the user's real paid amount from `/users/earnings` (exact, never rounded up), and sharing is opt-in.
- **Why it matters:** this is the loop that makes month 3 better than month 1. Proof of payment is the strongest answer to "why another cashback app?"
- **Timing:** this only starts working in month 2–3, because confirmations take 45–60 days.
- **Estimate:** reminders lift repeat orders by 15–25% among users who answer the tub-size question (**assumption** based on the predictable buying cycle; no benchmark found).

### What the loops add up to
Total K-factor of about **0.1–0.3 (estimate)**. That's realistic for a deals app and still worth having: every 100 installs from a channel become roughly 110–130. The agent brief's "K > 1" benchmark does not fit this category, and we should not plan around it.

---

## 6. Play Store (ASO)

**Position:** we are a fitness deals tool, not a cashback app. "Cashback" is a crowded word in search; "protein price" and "supplement offers" are not.

- **Title (30 chars max), pattern:** `[Name]: Protein Deals & Cashback`, adjusted to fit the length once the name is chosen.
- **Short description (80 chars max):** "Compare protein ₹ per gram, buy genuine, earn cashback. Powered by CashKaro."
- **Keywords to work into the full description** (in natural sentences, no stuffing): whey protein offers, protein price per gram, creatine offers, supplement coupons, gym equipment deals, genuine protein check, protein cashback, home gym. Mention store names only as factual "shop at" lists. **Assumption:** Google Play policy allows naming partner stores in a description but not using other brands' names or logos to suggest endorsement. Have CashKaro's legal or partnerships team check before launch.
- **Hindi listing (hi-IN)** for Aarav, written in plain Hindi ("प्रोटीन का असली दाम, प्रति ग्राम"), not a word-for-word translation.
- **Screenshots (in order):** 1) ₹/g after cashback comparison; 2) "How to check your tub is genuine"; 3) a trainer stack; 4) price-drop alert; 5) progress to ₹250 withdrawal; 6) "Powered by CashKaro: ₹2,000 Cr+ paid to users" (CashKaro's own FY26 figure, [YourStory](https://yourstory.com/2026/05/cashkaro-registers-72-rise-in-revenues-for-fy26-ebitda-down-40); confirm the claim with CashKaro first). **No cashback rates in screenshots.** Rates change and contradict each other on CashKaro's own pages (research section 3), so a screenshot rate will become false.
- **Ratings:** ask for a rating with Google's in-app review prompt at a happy moment: after a user saves their first price alert, or after a successful withdrawal. Never right after a click-out, because the user hasn't been paid yet and anything that goes wrong becomes a 1-star review.
- **Watch for:** 1-star reviews saying "cashback not tracked". These come from users who switched to the store's app. The in-app "stay in the browser" warning is also our rating defence.

---

## 7. Content pillars and SEO (zero budget)

| Pillar | For | Format | Cadence | Where |
|---|---|---|---|---|
| **1. The ₹/g index** | Kabir, Aarav, Ishita | Monthly table of 30 products, after-cashback ₹/g per store, dated | Monthly; a sale edition during big sales | CashKaro blog (SEO), Reddit data post, carousels, app |
| **2. Is it genuine? (brand by brand)** | Aarav, Kabir | "How to verify ON / MuscleBlaze / HealthKart" with the brand's own check (TRU Seal, scratch codes). Never "this brand is fake" | One page per brand, evergreen | CashKaro blog (long-tail SEO: "how to check original [brand] whey"), app checker |
| **3. Sale calendar and deal drops** | Kabir, Neha, Sameer | Friday Deal Drop, "sale starts in 2 days" posts | Weekly + every big sale | Telegram, WhatsApp Channel, push |
| **4. Plain-English basics** | Aarav, Ishita | Whey vs isolate vs gainer, what creatine is, "does whey make women bulky" (myth vs label facts). Factual, no health claims; a qualified creator for anything that's advice | 2 a month | Reels/shorts by trainers (with #ad), blog |
| **5. Real receipts** (from month 3) | Everyone | Opt-in "I got ₹X back" cards, trainer earnings stories (with consent, no personal data) | Weekly from month 3 | Instagram, channel, Play listing updates |
| **6. Pink tax** (from month 2) | Ishita | ₹/g of "for her" products vs standard ones, numbers only | Monthly | Instagram, blog |

**SEO, specifically (Asks to CashKaro SEO):**
1. Add a "Compare ₹/g in the app" banner to CashKaro's existing fitness store pages ([MuscleBlaze](https://cashkaro.com/stores/muscleblaze-coupon-codes), [HealthKart](https://cashkaro.com/stores/healthkart), [Nutrabay](https://cashkaro.com/stores/nutrabay-coupon-codes), [Decathlon](https://cashkaro.com/stores/decathlon-coupon), Hyugalife, MuscleTech). They already rank for "[store] coupon" searches.
2. Host the monthly ₹/g index on CashKaro's blog, which already has [a protein-savings article](https://cashkaro.com/blog/how-to-save-on-protein-supplements-in-india/250450). Update one URL every month instead of making new posts, so it builds ranking.
3. 10–15 "how to check original [brand]" pages over 90 days.

**Estimate:** SEO and blog bring 3,000–8,000 installs in 90 days, growing every month. Most of the payoff comes after day 90.

---

## 8. Partnerships with stores and brands

**Our pitch to brand sites:** "We send buyers to your website, not to Amazon. Our core message is 'buy from the source'." That is true (research position 1) and it lines up with every D2C brand's margin. It is our strongest negotiating point.

| Partner | Ask | Why they'd say yes | Priority |
|---|---|---|---|
| **MuscleBlaze** | Launch-window boosted cashback (for example +2–3% for 14 days, from their marketing budget) and an app-only coupon code | Highest current rate, D2C margin, Biozyme is a Kabir staple | 1 |
| **Nutrabay** | Raise third-party brand cashback from 0% (research: an ON tub there earns nothing) at least during launch | We'd show them as "0% on other brands" otherwise, which costs them | 1 |
| **Hyugalife** | Launch bonus + featured placement | Best rate for third-party brands like MuscleTech; smaller player that wants volume | 2 |
| **HealthKart** | A rate closer to competitors (Zingoy shows up to 5% vs CashKaro's 2%) | Otherwise our comparison shows Zingoy-level rates elsewhere | 2 |
| **Myprotein India** | Get them onto CashKaro at all (0% today; ShopBack shows 6%) | Kabir buys there. "No cashback right now" is an honest state but a weak one | 3 |
| **Optimum Nutrition India** | Permission to link TRU Seal verification prominently; an official authorised-seller list | Helps their anti-counterfeit work at no cost | 2 (trust, not revenue) |
| **Decathlon** | Better new-user rate for a "home gym" campaign in March | Neha's main store | 3 |
| **Local value gyms** (78% of members, research section 2) | Trainer QR poster at the front desk | The trainer earns, the gym looks helpful | Month 2, through founding trainers |

All store deals go through CashKaro's partnerships team (Ask). We don't negotiate rates directly. Any launch bonus must show in the app as an API rate with an end date, never as text we hardcode.

**What we don't do:** no paid placements that rank a product higher in the ₹/g tool. The ranking is by number only. If we ever sell placement, it's labelled "Sponsored" and kept apart from the comparison. The tool is only worth anything if people trust it.

---

## 9. Measurement

### North Star
**Monthly users with at least one tracked fitness order** (pending or confirmed in CashKaro orders), split into new-to-CashKaro and existing CashKaro users.

Why this and not installs: it counts only people who bought through us, and it's the number that earns CashKaro money.

### Funnel and targets (estimates for days 1–90)

| Stage | Event (Firebase Analytics, no personal data) | Target |
|---|---|---|
| Install | `first_open` with source (install referrer) | 20,000–40,000 total |
| Used a tool | `ppg_compare`, `genuine_check_open`, `stack_view` | 60% of installs |
| Logged in | `login_success` | 35–45% of installs |
| Click-out | `click_out` (existing event pattern from Cards.xtra) | 25–35% of installs |
| Tracked order | daily job comparing CashKaro orders to our click ids (**Ask**: can we see orders per click id or only per user?) | 10–15% of installs = 2,500–5,000 users |
| Retained | opened the app in days 25–35 | 20%+ of installs |
| Withdrew | `withdraw_success` | Few before day 60 (confirmation lag); 5% of installs by day 90 |

### Per-channel measurement

Every link carries a source tag in the Play Store `referrer`, which Firebase Analytics on Android reads at install. Channel tags: `ck_push`, `ck_email`, `ck_storepage`, `ck_blog`, `trainer_<code>`, `share_ppg`, `share_stack`, `invite`, `tg_channel`, `wa_channel`, `reddit`, `organic` (no tag).

| Channel | Leading metric (week 1) | Real metric (day 30) | Keep / fix / kill at day 90 |
|---|---|---|---|
| CashKaro push/email | Install rate per 1,000 pushed | % with a tracked order; % new-to-CashKaro | Keep if holdout test shows more fitness orders than the control group; otherwise reduce to sale moments only |
| CashKaro store-page banner | Click-through rate | Tracked orders | Keep if ≥ 1% click-through |
| Trainers | Installs per trainer | Tracked orders per trainer; repeat orders | Keep trainers with 10+ tracked orders; replace the rest with new recruits |
| ₹/g share card | Shares per 100 comparisons | Installs per 100 shares | Fix the card design if < 5% share rate; kill only if < 1 install per 100 shares |
| Gym-buddy invite | Invites sent | Invited users with a tracked order | Depends on the referral Ask |
| Telegram/WhatsApp channels | Member growth, click rate per post | Installs, tracked orders | Keep if ≥ 2% of members install a month |
| Reddit | Upvotes, comments | Installs tagged `reddit` | Post only when we have new data; never more than once a month |
| SEO/blog | Search impressions (CashKaro's search console) | Installs from `ck_blog` | Keep (slow channel; judge at day 180) |

### Weekly review (30 minutes, every Monday)
Installs by channel, the funnel, tracked orders, share rate, Play rating, top 3 complaints. One decision a week: what to double, what to stop.

### Experiments for the first 90 days
About 2–3 a week is realistic for a two-person team. 10+ a month is not. Run each until it has about 1,000 users per variant or two weeks, whichever comes first.

1. Onboarding first screen: "₹ per gram" vs "Is your protein genuine?" → which gets more tool use?
2. Ask for login before or after the first comparison (Cards.xtra already allows guest mode, D12).
3. Share card with or without the user's own city ("cheapest in Indore") → share rate.
4. "Progress to ₹250" bar on Home vs only in Earnings → repeat click-outs.
5. Restock reminder at 75% vs 90% of run-out time → repeat orders.
6. Friday 7 pm vs Sunday 10 am Deal Drop → click rate.
7. Hindi vs English push for users with a Hindi phone language → click rate.
8. Trainer stack page with or without "total cost after cashback" → installs per view.

---

## 10. Asks to CashKaro teams (each needs a named owner by 13 Dec)

| # | Ask | Team | Why it matters | If the answer is no |
|---|---|---|---|---|
| 1 | Does `referral_user` in `/signupV1` credit the referrer (10% lifetime + signup bonus) for signups from our app? What value goes in it (user id, referral code)? | Mini-app API | Loops 2 and 3 depend on it | Trainers fall back to EarnKaro links outside the app; drop the in-app invite |
| 2 | Fitness user segment + push, email and store-page banner slots for launch day and Republic Day | CRM / growth | Largest week-1 channel | Launch with creators and channels only; halve the install estimate |
| 3 | 10% holdout in the push segment | CRM / analytics | Shows whether we add orders or just move them | We can't prove we add orders; say so in reports |
| 4 | Host the ₹/g index and "how to verify" pages on the CashKaro blog; banners on fitness store pages | SEO | Main long-term free channel | Publish on our Firebase Hosting site (slower to rank) |
| 5 | Shortlist 80 fitness creators, help sign 50 | EarnKaro | Main distribution channel | Founder recruits 20 trainers directly through gyms and Instagram |
| 6 | Launch-window rate boosts from MuscleBlaze, Nutrabay, Hyugalife, HealthKart | Partnerships | Gives Sameer (P6) a reason to try us | Launch without a bonus; lead with tools |
| 7 | Publish under CashKaro's organisation Play developer account | Tech / legal | Avoids a possible 14-day test wait; trust | Set up a personal account now and start the 12-tester test in week 2 |
| 8 | Can we see tracked orders per click id (not just per user)? | Mini-app API | Channel-level revenue measurement | Measure per user and source instead (less exact) |
| 9 | Confirm Play listing wording that names partner stores is fine | Legal | Avoids a listing takedown | Use categories only ("brand sites, marketplaces") |

---

## 11. Risks to growth (and what we do about them)

| Risk | Effect | What we do |
|---|---|---|
| API can't list fitness stores with live rates | No product | Week-1 blocker. Launch date slips; GTM pauses but the channels keep growing |
| Users open the store's app and lose cashback | "Cashback not tracked" 1-star reviews | Force the browser, show a clear "stay in the browser" note before every click-out, and link Missing Cashback |
| Curated price list goes stale | The ₹/g tool shows wrong numbers, and trust is gone | Every price shows its "checked on" date; anything older than 7 days greys out (Remote Config); founder's weekly 1-hour update |
| A creator makes a health claim or calls a brand fake | ASCI complaint, possible lawsuit (see the BigMuscles case in research section 5) | Written brief, #ad required, we spot-check posts, and drop repeat offenders |
| FSSAI action against a product we feature | Reputation | Remote Config flag to hide any product within minutes |
| Zingoy/ShopBack pay more on a store | Users leave for the higher rate | Don't compete on rate alone; compete on tools + trust. Show the rate honestly anyway |
| Cannibalising CashKaro | CashKaro sees no gain and withdraws support | Holdout test (Ask 3); report new-to-CashKaro users separately |
| 45–60 day confirmation feels like "they never pay" | Churn in month 2 | Show "expected by [date]" from the orders API on every pending order; send a push when cashback confirms |
| Republic Day sale dates differ from past years | Launch timing off | Watch the announcements in early January; the plan works for any date from 10 to 20 Jan |

---

## 12. What I need from the other roles

- **PM:** put the ₹/g tool (with a curated list of 30 products and dated prices) and click-out-through-browser in MVP scope. Without them, there's no GTM story. Restock reminders and share cards can be late in week 4, but must exist before the trainer window.
- **Software lead:** confirm the deep-link plan (Firebase Hosting + App Links + Play Install Referrer, no extra vendor), and that `click_out` logs a source tag and the creator code.
- **Android lead:** the click-out must open Chrome (or a Custom Tab) and never hand off to the MuscleBlaze/HealthKart/Nutrabay apps through Android App Links. Test this on a phone that has those apps installed. Also: Android 13+ notification permission prompt timing (ask after the user saves their first alert, not on first open).
- **Designer (founder):** the share card is the most-seen piece of our brand. Design it first, at WhatsApp-preview and Instagram-story sizes.
