export type ProductType = 'whey' | 'isolate' | 'plant' | 'creatine';
export type ProductTag = 'veg' | 'lactose_free' | 'plant' | 'budget' | 'premium';
export interface Product {
  id: string;            // kebab-case, unique
  brandId: string;       // matches Brand.id
  name: string;          // product name as the brand writes it, without flavour
  type: ProductType;
  packGrams: number;     // net weight of the pack size you checked (e.g. 1000, 2000, 250)
  servingGrams: number;  // one serving (scoop) in grams, as on the label
  activePerServingGrams: number; // protein per serving (protein products) or creatine per serving (creatine)
  tags: ProductTag[];
  sourceUrl: string;     // the page you read these numbers from (https)
  checkedOn: string;     // '2026-11-27'
}
export interface Brand {
  id: string;            // kebab-case
  name: string;
  /** How the BRAND itself tells buyers to check a pack is authentic. Steps in plain English, from the brand's own page. Empty array if the brand publishes nothing. */
  verifySteps: string[];
  /** The brand's own verification page or tool, if one exists. */
  verifyUrl?: string;
  /** Page the verify steps were taken from. */
  verifySourceUrl?: string;
  /** Store slugs (from the allowed list below) where this brand is sold, ONLY where you confirmed it (e.g. the store's own brand page). */
  soldAt: string[];
  checkedOn: string;     // '2026-11-27'
}
