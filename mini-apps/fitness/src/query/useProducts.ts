/**
 * useProducts — the product feed hooks: shelves, a shelf's products (paged),
 * one product and its price history. All through the BFF `/products` routes.
 * A shelf is just a scraped search term, so new shelves appear with no app
 * change; an empty list is a normal state (nothing scraped yet), not an error.
 */
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  getShelves,
  getProducts,
  getProduct,
  getProductHistory,
  type ProductFilters,
  type ProductPage,
} from '../api/products';
import { PRODUCTS_API } from '../config/env';
import { qk } from './keys';

const enabled = !!PRODUCTS_API.baseUrl;

export function useShelves() {
  return useQuery({
    queryKey: qk.products.shelves(),
    enabled,
    staleTime: 30 * 60 * 1000,
    queryFn: ({ signal }) => getShelves(signal),
  });
}

export function useShelfProducts(shelf: string, filters: ProductFilters = {}) {
  return useInfiniteQuery<ProductPage>({
    queryKey: qk.products.list(shelf, filters),
    enabled: enabled && !!shelf,
    initialPageParam: 1,
    staleTime: 10 * 60 * 1000,
    queryFn: ({ pageParam, signal }) => getProducts(shelf, filters, pageParam as number, signal),
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
  });
}

export function useProductDetail(id: string | undefined) {
  return useQuery({
    queryKey: qk.products.one(id ?? ''),
    enabled: enabled && !!id,
    staleTime: 20 * 60 * 1000,
    queryFn: ({ signal }) => getProduct(id as string, signal),
  });
}

export function useProductHistory(id: string | undefined) {
  return useQuery({
    queryKey: qk.products.history(id ?? ''),
    enabled: enabled && !!id,
    staleTime: 60 * 60 * 1000,
    queryFn: ({ signal }) => getProductHistory(id as string, signal),
  });
}
