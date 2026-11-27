import type { Brand } from './types';

// Every row was read from the linked source on 2026-11-27. Verify steps are
// paraphrased from the brand's own page; the app never says a pack is fake.
export const BRANDS: Brand[] = [
  {
    id: 'optimum-nutrition',
    name: 'Optimum Nutrition',
    verifySteps: [
      'Newer stickers: scan the QR code on the authenticity sticker to open the verification page.',
      'Scratch the silver strip to reveal the 6-digit unique code.',
      'On that page, enter the 6-digit code and your mobile number.',
      'Older stickers: SMS ON <space> your 6-digit code to 57575, or enter the code at authenticateon.in.',
    ],
    verifyUrl: 'https://authenticateon.in/glanbia',
    verifySourceUrl:
      'https://www.optimumnutrition.co.in/products/gold-standard-100-whey-protein-powder-double-rich-chocolate-1118950',
    soldAt: ['healthkart-perks', 'nutrabay-coupon-codes-perks', 'hyugalife-coupons-perks', 'flipkart'],
    checkedOn: '2026-11-27',
  },
  {
    id: 'isopure',
    name: 'Isopure',
    verifySteps: [
      'Every Isopure pack has a verification sticker with a unique code.',
      'Scratch the sticker and scan it to authenticate the pack before you open the seal.',
    ],
    verifySourceUrl:
      'https://www.optimumnutrition.co.in/products/isopure-zero-carb-protein-220lbs1kg-unflavoured-1151055',
    soldAt: ['nutrabay-coupon-codes-perks', 'hyugalife-coupons-perks', 'flipkart'],
    checkedOn: '2026-11-27',
  },
  {
    id: 'muscleblaze',
    name: 'MuscleBlaze',
    verifySteps: [
      'Go to the "Authenticate your product" box on the muscleblaze.com home page.',
      'Enter the code from your pack in the #HXXXXXX format, and your phone number.',
      'Tap Authenticate Now.',
    ],
    verifyUrl: 'https://www.muscleblaze.com/',
    verifySourceUrl: 'https://www.muscleblaze.com/',
    soldAt: [
      'muscleblaze-coupon-codes-perks',
      'healthkart-perks',
      'nutrabay-coupon-codes-perks',
      'hyugalife-coupons-perks',
      'amazon',
      'flipkart',
    ],
    checkedOn: '2026-11-27',
  },
  {
    id: 'muscletech',
    name: 'MuscleTech',
    // MuscleTech India's check page could not be read (the site blocks
    // automated readers), so no steps or link are listed until verified.
    verifySteps: [],
    soldAt: [
      'muscletech-coupon-perks',
      'healthkart-perks',
      'nutrabay-coupon-codes-perks',
      'hyugalife-coupons-perks',
      'flipkart',
    ],
    checkedOn: '2026-11-27',
  },
  {
    id: 'dymatize',
    name: 'Dymatize',
    verifySteps: [
      "Open Dymatize India's Product Authenticator page.",
      'Enter your mobile number and the OTP sent to it.',
      'Enter the unique code from your pack to confirm it is genuine.',
    ],
    verifyUrl: 'https://dymatize.co.in/product-authenticator',
    verifySourceUrl: 'https://dymatize.co.in/product-authenticator',
    soldAt: ['nutrabay-coupon-codes-perks', 'hyugalife-coupons-perks'],
    checkedOn: '2026-11-27',
  },
  {
    id: 'myprotein',
    name: 'Myprotein',
    verifySteps: [
      'Find the sticker on the back of the pack and scratch it to reveal the unique code.',
      'Scan the QR code on the sticker.',
      'Enter the 12-digit code to confirm the pack is authentic.',
    ],
    verifySourceUrl: 'https://www.myprotein.co.in/p/sports-nutrition/impact-whey-protein/11654605/',
    soldAt: ['nutrabay-coupon-codes-perks', 'hyugalife-coupons-perks'],
    checkedOn: '2026-11-27',
  },
  {
    id: 'nutrabay',
    name: 'Nutrabay',
    verifySteps: [
      "Open Nutrabay's Authenticate Your Product page.",
      'Choose where you bought the product (Nutrabay.com or Other).',
      'Enter the NAC code and the scratch code from your pack, then tap Continue.',
    ],
    verifyUrl: 'https://nutrabay.com/authenticate/',
    verifySourceUrl: 'https://nutrabay.com/authenticate/',
    soldAt: ['nutrabay-coupon-codes-perks', 'hyugalife-coupons-perks'],
    checkedOn: '2026-11-27',
  },
  {
    id: 'as-it-is',
    name: 'AS-IT-IS Nutrition',
    verifySteps: [],
    soldAt: ['nutrabay-coupon-codes-perks'],
    checkedOn: '2026-11-27',
  },
  {
    id: 'avvatar',
    name: 'Avvatar',
    verifySteps: [
      'Scratch the label on the lid to reveal the unique verification code.',
      "On Avvatar's Authenticate page, select your label type and enter the code with your contact details.",
      'Tap Verify.',
    ],
    verifyUrl: 'https://www.avvatarindia.com/authenticate',
    verifySourceUrl: 'https://www.avvatarindia.com/authenticate',
    soldAt: ['nutrabay-coupon-codes-perks', 'hyugalife-coupons-perks'],
    checkedOn: '2026-11-27',
  },
  {
    id: 'nakpro',
    name: 'Nakpro',
    // nakpro.com/pages/product-authentication exists but lists no steps.
    verifySteps: [],
    soldAt: ['hyugalife-coupons-perks'],
    checkedOn: '2026-11-27',
  },
  {
    id: 'wellcore',
    name: 'Wellcore',
    verifySteps: [],
    soldAt: ['nutrabay-coupon-codes-perks'],
    checkedOn: '2026-11-27',
  },
  {
    id: 'fuel-one',
    name: 'Fuel One',
    verifySteps: [
      'Go to the "Authenticate your product" box on the fuelone.in home page.',
      'Enter the code from your pack in the #HXXXXXX format, and your phone number.',
      'Tap Authenticate Now.',
    ],
    verifyUrl: 'https://www.fuelone.in/',
    verifySourceUrl: 'https://www.fuelone.in/',
    soldAt: ['fuel-one-coupons-perks'],
    checkedOn: '2026-11-27',
  },
  {
    id: 'truebasics',
    name: 'TrueBasics',
    verifySteps: [],
    soldAt: ['truebasics-coupons-perks', 'hyugalife-coupons-perks'],
    checkedOn: '2026-11-27',
  },
  {
    id: 'oziva',
    name: 'OZiva',
    verifySteps: [],
    soldAt: ['healthkart-perks', 'hyugalife-coupons-perks'],
    checkedOn: '2026-11-27',
  },
];
