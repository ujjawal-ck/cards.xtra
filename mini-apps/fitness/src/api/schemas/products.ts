/**
 * Contracts for the BFF `/products` responses (`x-contract: products-v1`).
 * We own this contract, so required fields are strict: a drift is reported
 * (checkContract) and the mapper degrades, it never crashes.
 */
import { z } from 'zod';

export const ProductRowSchema = z
  .object({
    id: z.string(),
    partner: z.string(),
    productId: z.string(),
    name: z.string(),
    brand: z.string(),
    price: z.number().nullable(),
    mrp: z.number().nullable(),
    discountPercent: z.number().nullable(),
    seller: z.string().nullable(),
    inStock: z.boolean(),
    rating: z.number().nullable(),
    ratingCount: z.number().nullable(),
    netQuantity: z.object({ raw: z.string().nullable(), grams: z.number().nullable() }),
    pricePer100g: z.number().nullable(),
    categoryPath: z.array(z.string()),
    sourceUrl: z.string().nullable(),
    scrapedAt: z.string().nullable(),
  });

export const ProductDetailSchema = ProductRowSchema.extend({
  images: z.array(z.string()),
  offers: z.array(
    z
      .object({
        type: z.string().nullable(),
        text: z.string().nullable(),
        code: z.string().nullable(),
        discountAmount: z.number().nullable(),
        discountPercent: z.number().nullable(),
      })
      .passthrough(),
  ),
  specs: z.record(z.string(), z.record(z.string(), z.string())),
  ingredients: z.unknown().nullable(),
  keyActives: z.array(z.unknown()),
  claims: z.array(z.string()),
});

export const ProductListSchema = z.object({
  data: z.array(ProductRowSchema),
  meta: z
    .object({ page: z.number(), limit: z.number(), total: z.number(), hasMore: z.boolean(), asOf: z.string() })
    .passthrough(),
});
export const ProductDetailResponseSchema = z.object({ data: ProductDetailSchema });
export const ShelvesSchema = z.object({
  data: z.array(z.object({ id: z.string(), label: z.string(), products: z.number() })),
});
export const PriceHistorySchema = z.object({
  data: z.array(z.object({ at: z.string().nullable(), price: z.number(), mrp: z.number().nullable(), inStock: z.boolean() })),
});

// Explicit types (this project does not run zod inference in strict mode).
export interface ProductRow {
  id: string;
  partner: string;
  productId: string;
  name: string;
  brand: string;
  price: number | null;
  mrp: number | null;
  discountPercent: number | null;
  seller: string | null;
  inStock: boolean;
  rating: number | null;
  ratingCount: number | null;
  netQuantity: { raw: string | null; grams: number | null };
  pricePer100g: number | null;
  categoryPath: string[];
  sourceUrl: string | null;
  scrapedAt: string | null;
}
export interface ProductOffer {
  type: string | null;
  text: string | null;
  code: string | null;
  discountAmount: number | null;
  discountPercent: number | null;
}
export interface ProductDetail extends ProductRow {
  images: string[];
  offers: ProductOffer[];
  specs: Record<string, Record<string, string>>;
  ingredients: unknown;
  keyActives: unknown[];
  claims: string[];
}
export interface Shelf {
  id: string;
  label: string;
  products: number;
}
export interface PricePoint {
  at: string | null;
  price: number;
  mrp: number | null;
  inStock: boolean;
}
