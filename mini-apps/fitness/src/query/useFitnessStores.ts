/**
 * useFitnessStores — the live fitness store list (one category call plus one
 * store-page call per marketplace), mapped and merged.
 *
 * If the category call fails the whole query fails (honest error state);
 * a failing marketplace page just drops that one store.
 */
import { useQuery } from '@tanstack/react-query';
import { getCategoryOffers, getOfferStore } from '../api/cashkaro';
import {
  mapFitnessCategory,
  mapFitnessStorePage,
  type FitnessStore,
} from '../api/fitnessStoresMapper';
import { FITNESS_CATEGORY, FITNESS_STORES } from '../data/fitnessStores';
import { useRefetchOnFocus } from './useRefetchOnFocus';
import { qk } from './keys';

export async function fetchFitnessStores(): Promise<FitnessStore[]> {
  const categoryEntries = FITNESS_STORES.filter((s) => s.source === FITNESS_CATEGORY);
  const pageEntries = FITNESS_STORES.filter((s) => s.source === 'store-page');

  const [category, ...pages] = await Promise.all([
    getCategoryOffers(FITNESS_CATEGORY),
    ...pageEntries.map((e) => getOfferStore(e.slug).catch(() => null)),
  ]);

  const fromCategory = mapFitnessCategory(category, categoryEntries);
  const fromPages = pages
    .map((res, i) => (res ? mapFitnessStorePage(res, pageEntries[i]) : null))
    .filter((s): s is FitnessStore => s !== null);
  return [...fromCategory, ...fromPages];
}

export function useFitnessStores() {
  const query = useQuery<FitnessStore[]>({
    queryKey: qk.offers.fitness(),
    staleTime: 5 * 60 * 1000,
    queryFn: fetchFitnessStores,
  });
  useRefetchOnFocus(query);
  return query;
}
