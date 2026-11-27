/**
 * Image registry — every PNG in src/assets/images, grouped by subfolder.
 *
 * Why explicit require()s: Metro can only resolve `require()` when the
 * path is a string literal at the call site, so we list each file. If
 * an image is added or removed, this file must be updated too. The
 * camelCase key is the filename with its category prefix and extension
 * stripped (e.g. `card-axis-magnus.png` -> `axisMagnus`).
 *
 * Usage:
 *   import { images } from '../assets/images';
 *   <Image source={images.cards.axisMagnus} ... />
 *   <ImageBackground source={images.backgrounds.home} ... />
 */

export const images = {
  cards: {
  },
  categories: {
    banking: require('./categories/cat-banking.png'),
    beautyAndGrooming: require('./categories/cat-beauty-and-grooming.png'),
    departmental: require('./categories/cat-departmental.png'),
    education: require('./categories/cat-education.png'),
    electronics: require('./categories/cat-electronics.png'),
    fashion: require('./categories/cat-fashion.png'),
    flightsAndTravel: require('./categories/cat-flights-and-travel.png'),
    foodAndGrocery: require('./categories/cat-food-and-grocery.png'),
    healthAndWellness: require('./categories/cat-health-and-wellness.png'),
    homeAndKitchen: require('./categories/cat-home-and-kitchen.png'),
    hosting: require('./categories/cat-hosting.png'),
    loans: require('./categories/cat-loans.png'),
    mobile: require('./categories/cat-mobile.png'),
    newOnCashkaro: require('./categories/cat-new-on-cashkaro.png'),
    pharmacy: require('./categories/cat-pharmacy.png'),
  },
  brands: {
  },
  stores: {
    amazon2: require('./stores/store-amazon-2.png'),
    axisIndianOilCard1: require('./stores/store-axis-indian-oil-card-1.png'),
    myntra31: require('./stores/store-myntra-3-1.png'),
    tata: require('./stores/store-tata.png'),
    tatamg: require('./stores/store-tatamg.png'),
  },
  backgrounds: {
    darkblue: require('./backgrounds/bg-darkblue.png'),
    home: require('./backgrounds/bg-home.png'),
    medium: require('./backgrounds/bg-medium.png'),
    small: require('./backgrounds/bg-small.png'),
  },
  help: {
    // Cobalt hero for the "We're here to help!" page — gradient + headset
    // illustration + baked heading, exported from Figma (node 6308:31058).
    masthead: require('./help/help-masthead.png'),
    // GainKaro app-logo tile for the "How GainKaro Works?" help topic
    // (Figma 3632:194976).
    appLogo: require('./help/help-app-logo.png'),
    // Cobalt "Missing Cashback?" hero — gradient + phone-checklist illustration
    // + baked heading, exported from Figma (Masthead/Main, node 3437:72827).
    missingCashbackMasthead: require('./help/missing-cashback-masthead.png'),
  },
  filters: {
    bills: require('./filters/filter-bills.png'),
    dining: require('./filters/filter-dining.png'),
    foodOrdering: require('./filters/filter-food-ordering.png'),
    fuel: require('./filters/filter-fuel.png'),
    grocery: require('./filters/filter-grocery.png'),
    shopping: require('./filters/filter-shopping.png'),
    travel: require('./filters/filter-travel.png'),
  },
  logos: {
    darkBig: require('./logos/logo-dark-big.png'),
    darkSmall: require('./logos/logo-dark-small.png'),
    lightBig: require('./logos/logo-light-big.png'),
  },
  storepage: {
  },
  // ScreenState illustrations (Figma "Image/ScreenState", 156×156 raster
  // renders) — used by the store-page timeline info bottom sheets.
  screenstate: {
    appOrders: require('./screenstate/screenstate-app-orders.png'),
    tracking: require('./screenstate/screenstate-tracking.png'),
    confirmation: require('./screenstate/screenstate-confirmation.png'),
  },
  onboarding: {
  },
  // Promotional full-bleed banners shown in sheets/overlays. `shopAsUsual`
  // is the "Shop as Usual, Earn Cashback" Offers welcome banner — the
  // portrait artwork is ~720×900 (4:5); PROMO_ASPECT in PromoTopSheet
  // assumes that ratio, so keep new banners here close to it.
  promos: {
    shopAsUsual: require('./promos/promo-shop-as-usual.png'),
  },
} as const;

export type ImageGroupKey = keyof typeof images;
