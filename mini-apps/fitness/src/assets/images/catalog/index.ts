/**
 * Catalogue art for GainKaro (Figma o8xUCUVFEovY4X9hNxTAkc, page "Imagery").
 *
 * The packs are unbranded studio renders: a product shows the art for its
 * type, never a photo of the real pack. Brand logos exist only for the brands
 * the Figma file draws (Optimum Nutrition, Avvatar); other brands show their
 * name, or the store logo the CashKaro API returns for a brand that is also
 * a store (MuscleBlaze, MuscleTech, Nutrabay, TrueBasics, Fuel One).
 */
import type { ImageSourcePropType } from 'react-native';
import type { Product, ProductType } from '../../../data/catalog/types';

export const catalogImages = {
  hero: require('./hero-supplements.jpg'),
  wheyRed: require('./whey-tub-red.jpg'),
  wheyBlack: require('./whey-tub-black.jpg'),
  isolate: require('./isolate-tub-white.jpg'),
  plant: require('./plant-protein.jpg'),
  creatineScoop: require('./creatine-scoop.jpg'),
  creatineTub: require('./creatine-tub-black.jpg'),
  toolCalculator: require('./tool-calculator.jpg'),
  toolCheckTub: require('./tool-check-tub.jpg'),
  onboarding1: require('./onboarding-1.jpg'),
  onboarding2: require('./onboarding-2.jpg'),
  onboarding3: require('./onboarding-3.jpg'),
} as const;

/** Category circle art (Home "Shop by category"). */
export const categoryImage: Record<ProductType, ImageSourcePropType> = {
  whey: catalogImages.wheyRed,
  isolate: catalogImages.isolate,
  plant: catalogImages.plant,
  creatine: catalogImages.creatineScoop,
};

/**
 * Product card art by type. Whey alternates between the two whey renders by
 * product id so a rail of whey tubs doesn't repeat one image.
 */
export function productImage(product: Product): ImageSourcePropType {
  switch (product.type) {
    case 'whey': {
      let h = 0;
      for (const ch of product.id) h = (h + ch.charCodeAt(0)) % 2;
      return h === 0 ? catalogImages.wheyBlack : catalogImages.wheyRed;
    }
    case 'isolate':
      return catalogImages.isolate;
    case 'plant':
      return catalogImages.plant;
    case 'creatine':
      return catalogImages.creatineTub;
  }
}

/** Brand logos drawn in the Figma file, by `Brand.id`. */
export const brandLogo: Partial<Record<string, ImageSourcePropType>> = {
  'optimum-nutrition': require('./brand-optimum-nutrition.png'),
  avvatar: require('./brand-avvatar.png'),
};
