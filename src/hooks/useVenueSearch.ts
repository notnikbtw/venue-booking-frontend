import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { GetAllEstablishmentsParams } from '@/api/establishment/establishment.type';

export const SORT_OPTIONS = [
  { value: 'top', label: 'Top rated', sortBy: 'weightedRating' },
  { value: 'reviews', label: 'Most reviewed', sortBy: 'commentsCount' },
  { value: 'average', label: 'Highest average', sortBy: 'avgRating' },
] as const;

export const RATING_OPTIONS = ['4.5', '4', '3.5'] as const;

export type VenueSort = (typeof SORT_OPTIONS)[number]['value'];
export type VenueView = 'all' | 'nearby' | 'favorites';

export type VenueSearch = {
  query: string;
  typeId?: number;
  minRating?: number;
  sort: VenueSort;
  page: number;
  view: VenueView;
};

type VenueSearchUpdate = Partial<Omit<VenueSearch, 'page'>>;

const DEFAULT_SORT: VenueSort = 'top';

const readPositiveInt = (value: string | null) => {
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : undefined;
};

const readSearch = (params: URLSearchParams): VenueSearch => {
  const rating = params.get('rating');
  const sort = params.get('sort');
  return {
    query: params.get('q')?.trim() ?? '',
    typeId: readPositiveInt(params.get('type')),
    minRating:
      rating && (RATING_OPTIONS as readonly string[]).includes(rating)
        ? Number(rating)
        : undefined,
    sort: SORT_OPTIONS.some(option => option.value === sort)
      ? (sort as VenueSort)
      : DEFAULT_SORT,
    page: readPositiveInt(params.get('page')) ?? 1,
    view:
      params.get('favorites') === '1'
        ? 'favorites'
        : params.get('near') === '1'
          ? 'nearby'
          : 'all',
  };
};

const setOrDelete = (
  params: URLSearchParams,
  key: string,
  value: string | number | undefined
) => {
  if (value === undefined || value === '') params.delete(key);
  else params.set(key, String(value));
};

export const toApiParams = (
  search: VenueSearch
): GetAllEstablishmentsParams => ({
  page: search.page,
  search: search.query,
  typeId: search.typeId,
  minRating: search.minRating,
  sortBy: SORT_OPTIONS.find(option => option.value === search.sort)?.sortBy,
});

export const useVenueSearch = () => {
  const [params, setParams] = useSearchParams();
  const search = useMemo(() => readSearch(params), [params]);

  const update = useCallback(
    (changes: VenueSearchUpdate, options?: { replace?: boolean }) =>
      setParams(
        previous => {
          const next = new URLSearchParams(previous);
          if ('query' in changes) setOrDelete(next, 'q', changes.query?.trim());
          if ('typeId' in changes) setOrDelete(next, 'type', changes.typeId);
          if ('minRating' in changes)
            setOrDelete(next, 'rating', changes.minRating);
          if ('sort' in changes)
            setOrDelete(
              next,
              'sort',
              changes.sort === DEFAULT_SORT ? undefined : changes.sort
            );
          if ('view' in changes) {
            setOrDelete(
              next,
              'favorites',
              changes.view === 'favorites' ? 1 : undefined
            );
            setOrDelete(
              next,
              'near',
              changes.view === 'nearby' ? 1 : undefined
            );
          }
          next.delete('page');
          return next;
        },
        { replace: options?.replace }
      ),
    [setParams]
  );

  const setPage = useCallback(
    (page: number, options?: { replace?: boolean }) =>
      setParams(
        previous => {
          const next = new URLSearchParams(previous);
          setOrDelete(next, 'page', page > 1 ? page : undefined);
          return next;
        },
        { replace: options?.replace }
      ),
    [setParams]
  );

  const pageHref = useCallback(
    (page: number) => {
      const next = new URLSearchParams(params);
      setOrDelete(next, 'page', page > 1 ? page : undefined);
      const query = next.toString();
      return query ? `?${query}` : '?';
    },
    [params]
  );

  const clearFilters = useCallback(
    () => update({ query: '', typeId: undefined, minRating: undefined }),
    [update]
  );

  const hasFilters = Boolean(search.query || search.typeId || search.minRating);

  return {
    search,
    update,
    setPage,
    pageHref,
    clearFilters,
    hasFilters,
  };
};
