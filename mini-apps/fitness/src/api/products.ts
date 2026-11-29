/**
 * products.ts — the product feed (shelves, products, detail, price history),
 * read through the BFF. Guest-safe: no Authorization is sent, so the BFF's
 * responses stay public and cacheable. Every response is checked against its
 * contract (schemas/products.ts).
 */
import { PRODUCTS_API } from '../config/env';
import { httpRequest } from './http/client';
import { checkContract } from './schemas/validate';
import {
  ProductListSchema,
  ProductDetailResponseSchema,
  ShelvesSchema,
  PriceHistorySchema,
  type ProductRow,
  type ProductDetail,
  type Shelf,
  type PricePoint,
} from './schemas/products';

export interface ProductFilters {
  q?: string;
  brand?: string;
  partner?: string;
  min_price?: number;
  max_price?: number;
  min_rating?: number;
  in_stock?: boolean;
  sort?: 'price' | '-price' | '-discount_percent' | '-rating' | '-rating_count';
}

export interface ProductPage {
  rows: ProductRow[];
  page: number;
  total: number;
  hasMore: boolean;
  asOf: string;
}

const get = <T>(path: string, query: Record<string, string | number | undefined> | undefined, signal?: AbortSignal) =>
  httpRequest<T>(PRODUCTS_API.baseUrl, path, { method: 'GET', query, signal, headers: { Accept: 'application/json' } });

export async function getShelves(signal?: AbortSignal): Promise<Shelf[]> {
  const res = await get<any>('/shelves', undefined, signal);
  checkContract('products/shelves', ShelvesSchema, res);
  return Array.isArray(res?.data) ? res.data : [];
}

export async function getProducts(
  shelf: string,
  filters: ProductFilters,
  page: number,
  signal?: AbortSignal,
): Promise<ProductPage> {
  const res = await get<any>(
    '',
    {
      shelf,
      page,
      limit: 20,
      q: filters.q,
      brand: filters.brand,
      partner: filters.partner,
      min_price: filters.min_price,
      max_price: filters.max_price,
      min_rating: filters.min_rating,
      in_stock: filters.in_stock ? 1 : undefined,
      sort: filters.sort,
    },
    signal,
  );
  checkContract('products/list', ProductListSchema, res);
  return {
    rows: Array.isArray(res?.data) ? res.data : [],
    page: Number(res?.meta?.page ?? page),
    total: Number(res?.meta?.total ?? 0),
    hasMore: Boolean(res?.meta?.hasMore),
    asOf: String(res?.meta?.asOf ?? ''),
  };
}

function split(id: string): [string, string] {
  const [partner, ...rest] = id.split(':');
  return [encodeURIComponent(partner), encodeURIComponent(rest.join(':'))];
}

export async function getProduct(id: string, signal?: AbortSignal): Promise<ProductDetail | null> {
  const [partner, pid] = split(id);
  const res = await get<any>(`/${partner}/${pid}`, undefined, signal);
  checkContract('products/detail', ProductDetailResponseSchema, res);
  return res?.data ?? null;
}

export async function getProductHistory(id: string, signal?: AbortSignal): Promise<PricePoint[]> {
  const [partner, pid] = split(id);
  const res = await get<any>(`/${partner}/${pid}/history`, undefined, signal);
  checkContract('products/history', PriceHistorySchema, res);
  return Array.isArray(res?.data) ? res.data : [];
}

export type { ProductRow, ProductDetail, Shelf, PricePoint };
