/**
 * useFitnessStores — the live fitness store list: one category call (logo,
 * headline, tracked link) plus one store-page call per store, whose rate rows
 * say in the API's own words what each rate covers. A store whose page fails
 * falls back to its category row (headline only, scope unknown).
 *
 * If the category call fails the whole query fails (honest error state).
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
  const [category, ...pages] = await Promise.all([
    getCategoryOffers(FITNESS_CATEGORY),
    ...FITNESS_STORES.map((e) => getOfferStore(e.slug).catch(() => null)),
  ]);

  const fromCategory = new Map(
    mapFitnessCategory(category, FITNESS_STORES.filter((s) => s.source === FITNESS_CATEGORY)).map((s) => [s.slug, s]),
  );
  const out: FitnessStore[] = [];
  FITNESS_STORES.forEach((entry, i) => {
    const page = pages[i] ? mapFitnessStorePage(pages[i], entry) : null;
    const listed = fromCategory.get(entry.slug);
    // The page has the rate rows; the list may carry a tracked link the page lacks.
    const store = page ? { ...page, cashbackUrl: page.cashbackUrl ?? listed?.cashbackUrl, logo: page.logo ?? listed?.logo } : listed;
    if (store) out.push(store);
  });
  return out;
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
