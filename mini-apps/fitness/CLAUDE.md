# CLAUDE.md — GainKaro, powered by CashKaro

Rules for code in `mini-apps/fitness/`. They follow the Cards.xtra rules (repo root `CLAUDE.md`), adapted for this app. Start with `README.md` and `docs/PLAN.md`.

## What this is

A separate Expo / React Native app (Android first) for fitness deals: live CashKaro cashback on supplement, wellness and marketplace stores, a protein price-per-gram calculator, brand authenticity guides, earnings and withdraw. No credit cards and no BankKaro. The builder is a product designer with no coding experience: everything must run, no placeholders.

## Stack

Expo SDK 54, React Native 0.81 (new architecture), React Navigation 7, TanStack Query, zod, expo-secure-store, @gorhom/bottom-sheet, Outfit fonts. Firebase is NOT installed yet (needs this app's own project). `babel.config.js` keeps `react-native-reanimated/plugin` last; `App.js` keeps `import 'react-native-gesture-handler';` first.

## Self-contained

Nothing imports from outside this folder (no `../../`). It has its own `package.json`, lockfile, CI (`.github/workflows/fitness-ci.yml` at the repo root) and package id `com.cashkaro.fitness`.

## Tokens are law

Every colour, spacing, radius and text style comes from `src/tokens`. Semantic colours only. The primary action colour is violet (`colors.action.primary.default`) and the only solid button colour; cashback amounts use `colors.cashback.default` (green). Cobalt (`colors.action.accent`) is for links.

## Data rules

- **Live first:** which stores exist and what they pay comes only from the CashKaro API (`src/query/useFitnessStores.ts`). `src/data/fitnessStores.ts` only says which stores count as fitness stores; a store the API doesn't return, or returns at 0%, is hidden.
- **Curated facts:** `src/data/catalog/` holds product label facts and brand authenticity steps. Every row has a source URL and a `checkedOn` date. Never add a row you haven't read from a source. No prices are stored anywhere.
- **No verdicts:** the app never says a product is fake or genuine, and never makes health claims.
- **Click-outs:** every Shop & Earn goes through `src/lib/useClickOut.tsx`.
- **Money:** exact amounts, formatted with `src/lib/money.ts`; cashback estimates round down.
- **Network:** every request goes through `src/api/http/client.ts`.
- **Secrets:** the app holds no CashKaro key. Every call goes to the BFF (`bff/`, `EXPO_PUBLIC_API_BASE_URL`), which adds the key and site token. Keys live only in the BFF env (`bff/.env.local` locally, Vercel in production). Never commit keys.

## Before committing

`npm run typecheck` and `npm test` from this folder must pass.
