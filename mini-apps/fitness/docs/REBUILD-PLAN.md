# GainKaro rebuild plan (draft, 27 Nov 2026)

Inputs:
- The PM review (`fitness-app-compile-d3307a/gainkaro-review/pm-review.md`): 9 P0, 19 P1, 10 P2.
- The Figma design spec. It is not written yet, so this plan waits for "spec final" before any visual work.

Rule: Figma wins over the current app on layout and visuals. The open question at the end covers where Figma and the PM review disagree.

## Checked in code (27 Nov)

| Finding | What the code does |
|---|---|
| P0-01 | The earnings mapper adds lifetime `total_rewards_earned` to withdrawable (`earningsMapper.ts`). The API also sends `confirmed_rewards`, `pending_rewards` and `paid_rewards`, which are ignored. On the fixture, rewards add ₹1,23,495.88 to withdrawable where ₹500 is right. |
| P0-03 | The offers mapper shows the raw API store name. |
| P0-04 | OrdersDetail falls back to the Tata MG logo, shows the gold-coin note and shows "Status goes here" demo steps. |
| P0-06 | `useClickOut` drops the pending click after login. |
| Colours | Buttons use `text.inverse` (white) labels. The semantic colours are violet (decision F5). |
| P0-05 dependency | Neither a persistence package nor `expo-web-browser` is installed. |

## Order of work

### Phase A: now, no design dependency

Logic, data and tests only, with no visual change. Each item lands as its own commit.

1. **P0-01 earnings truth.** Map the reward fields.
   - Withdrawable = `confirmed_cashback + confirmed_rewards`.
   - The Rewards sheet reads the real pending and paid amounts.
   - A missing field shows "—" and blocks Withdraw.
   - Add a mapper test on `doc.earnings.json`.
2. **P0-03 store names.** Add a `displayName` from `storeEntry(slug).name`, with "Perks", "CB" and "Live Paytm" stripped as a fallback. Add a test that no shown name contains those words.
3. **P0-02 applicable rate.**
   - Add `fitnessRateMatch` per store in `data/fitnessStores.ts`, for example Flipkart → "Food & Nutrition".
   - Estimates and sorting use only that rate.
   - With no match there is no rupee estimate. The calculator shows "Rate varies by product" instead.
4. **P0-04 orders.**
   - Delete the demo `STATUS_CONFIG`, the Tata MG fallback and the gold-coin note.
   - No data shows `ScreenState`.
   - A missing logo gets a neutral initial tile.
   - Need help opens Get Help, not a new claim.
5. **P1-19 demo data.**
   - Delete `MissingCashbackTrack` and `MissingCashbackTicketStatusReview` and their routes.
   - Sample defaults become empty or required props.
   - Add a test that greps the components for known sample strings.
6. **P0-06 resume after login.** Keep the pending click across OTP and Greeting, and log `login_resume_continue`. The "Continue to [store]" sheet uses a plain `BottomSheet` now and gets restyled in Phase C.
7. **P1-02 click-out failures.**
   - No URL disables the button.
   - An open failure shows a sheet.
   - Send `clickout_blocked`.
8. **P1-11 OTP errors.** Map wrong, expired, rate-limited and network errors to plain copy. Never show "Request failed (400)".
9. **P1-03 timeline tiles.** Hide tiles whose value the API leaves out.
10. **P0-09 withdraw copy.**
    - The success screen says "Withdrawal requested".
    - Drop "we'll notify you".
    - The withdrawals row on Earnings waits for the design.
11. **P0-08, analytics part that needs no Firebase.**
    - Add the PLAN §6.6 events.
    - Replace exact rupee amounts with buckets.
    - The GA4 and Crashlytics sinks wait for a Firebase project.
12. **P0-05 offline.**
    - Treat a paused query with no data as offline: show the offline `ScreenState`, never ₹0 or "no stores".
    - Cache persistence needs a native package (AsyncStorage). It goes in with the Phase C native batch.

### Phase B: on "spec final"

Tokens first, as one commit. Every component follows from them.

- Primary colour back to Saffron `#ff6d1d`.
- A new semantic token for the label on primary is dark `#262626`. Today Button, Chip and Badge use `text.inverse`, which is white.
- Saffron 700 `#b84507` is for orange text on light backgrounds.
- The cashback and tertiary text colours come from the spec. The PM review's contrast fixes (P1-17) apply unless Figma says otherwise.
- Log decision F9, which reverses F5 (violet).

### Phase C: screen by screen, in Figma order

1. Shared organisms first:
   - Button, Header and the sheets.
   - One `MessageSheet` that replaces the 13 `Alert.alert` calls in 9 files (P1-09).
2. Screens: Home → Store → Brand (P1-01) → ₹/g calculator (P1-13) → Earnings (P1-06, P1-08, the withdrawals row) → Withdraw → Orders → Profile and Help → Onboarding (P1-07).
3. Apply the glossary and sentence case on each screen as it's touched. Add the string-lint test at the end (P1-12).
4. Native batch, one rebuild: AsyncStorage persister (P0-05), `expo-web-browser` (P1-04), document picker (P1-15, if kept), Firebase once its project exists.

### Phase D: ship check

- Rebuild the APK against `https://gainkaro-bff.vercel.app`.
- Device check at 360 dp and 130% font (P1-16).
- Do the P2 items.

## Risks

1. **Spec churn.** The spec isn't final. Phase A avoids visuals, so a changed design costs only Phase B and C work.
2. **Saffron with dark labels touches every filled control.** It needs a new semantic token and a sweep of every `text.inverse` used on `action.primary`. Contrast must be re-checked: dark on Saffron passes, white on Saffron fails at 2.82:1.
3. **Figma and the PM review may disagree.** For example, Figma may show "Withdrawn successfully", white labels or hidden 0% rows. This needs a rule (see the open question).
4. **Native packages need a fresh build.** Each one means a roughly 15-minute local Gradle build. No phone or emulator is attached, so everything is verified by tests only until the user installs an APK.
5. **Backend unknowns:**
   - whether the reward fields come back for the mini-app key (needs a logged-in check through the BFF);
   - whether Flipkart's rate-row names stay stable;
   - whether store pages return timeline fields;
   - how `/payment/history` maps;
   - CashKaro's account-deletion URL.
6. **Blocked on people:**
   - A Firebase project for `com.cashkaro.fitness` (P0-08).
   - Legal for Privacy and Terms (P1-10).
   - A decision on Delete account (P0-07), since CashKaro has no delete endpoint.
7. **Nothing is committed.** The whole app sits uncommitted on `claude/fitness-app-planning-0e843d`. A rebuild on top of it without a baseline commit risks losing work.
8. **One writer.** Only this session edits `mini-apps/fitness/`. Other sessions send specs and findings, not edits.

## Open question for the user

When Figma and the PM review conflict on money truth or honesty, which wins?

Proposed answer: Figma wins on layout, visuals and tone, and the PM review wins on any number, status word or promise.
