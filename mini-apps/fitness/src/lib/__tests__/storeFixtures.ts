/**
 * Fitness stores as the live payload describes them on 29 Nov 2026: each
 * store's headline rate WITH the wording that says what it covers. The rows
 * mimic recorded store pages; nothing in the app reads this file.
 */
import flipkart from '../../api/__fixtures__/prod.store_flipkart.json';
import { mapFitnessStore, mapFitnessStorePage, type FitnessStore } from '../../api/fitnessStoresMapper';
import { storeEntry } from '../../data/fitnessStores';

function listed(slug: string, amount: string, details: string): FitnessStore {
  return mapFitnessStore(
    { cashback: { amount, payment_type: 'percent', details }, cashback_url: `https://example.test/${slug}`, image_url: '' },
    storeEntry(slug)!,
  )!;
}

export const stores: FitnessStore[] = [
  listed('muscleblaze-coupon-codes-perks', '7', 'Cashback on all Orders'),
  listed('nutrabay-coupon-codes-perks', '9', 'Cashback on Bioabsorb Brand Products'),
  listed('hyugalife-coupons-perks', '9', 'Cashback on Hyuga Brand Products'),
  listed('healthkart-perks', '2', 'Cashback on all orders'),
  listed('muscletech-coupon-perks', '4.50', 'Cashback on all orders'),
  listed('fuel-one-coupons-perks', '2.50', 'Cashback for New Users of Fuel One'),
  mapFitnessStorePage(flipkart, storeEntry('flipkart')!)!,
];
