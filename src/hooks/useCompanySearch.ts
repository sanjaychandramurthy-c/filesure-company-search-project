import { useCallback, useMemo, useState } from 'react';
import { COMPANIES } from '@/data';
import { applyFacetFilters, computeFacetCounts, createSearchEngine, sortResults } from '@/lib';
import type { CompanyStatus, IndianState, SortOption } from '@/types';
import { useDebouncedValue } from './useDebouncedValue';
import { readInitialUrlState, useUrlSync } from './useUrlSync';

const searchEngine = createSearchEngine(COMPANIES);

export function useCompanySearch() {
  const [initial] = useState(readInitialUrlState);
  const [query, setQueryState] = useState<string>(initial.query);
  const [states, setStates] = useState<IndianState[]>(initial.states);
  const [statuses, setStatuses] = useState<CompanyStatus[]>(initial.statuses);
  const [sortBy, setSortByState] = useState<SortOption>(initial.sortBy);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSizeState] = useState<number>(15);

  const debouncedQuery = useDebouncedValue(query, 150);

  useUrlSync({ query: debouncedQuery, states, statuses, sortBy });

  const baseSearchResults = useMemo(
    () => searchEngine.search(debouncedQuery),
    [debouncedQuery],
  );

  const facetCounts = useMemo(
    () => computeFacetCounts(baseSearchResults, { states, statuses }),
    [baseSearchResults, states, statuses],
  );

  const filteredResults = useMemo(() => {
    const faceted = applyFacetFilters(baseSearchResults, { states, statuses });
    return sortResults(faceted, sortBy, debouncedQuery.trim().length > 0);
  }, [baseSearchResults, states, statuses, sortBy, debouncedQuery]);

  const suggestions = useMemo(() => {
    if (debouncedQuery.trim().length < 3 || baseSearchResults.length > 0) return [];
    return searchEngine.suggest(debouncedQuery, 3);
  }, [debouncedQuery, baseSearchResults.length]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedResults = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredResults.slice(start, start + pageSize);
  }, [filteredResults, safePage, pageSize]);

  const isFiltered =
    debouncedQuery.trim().length > 0 || states.length > 0 || statuses.length > 0;

  const setQuery = useCallback((next: string) => {
    setQueryState(next);
    setPage(1);
  }, []);

  const toggleState = useCallback((state: IndianState) => {
    setStates((prev) =>
      prev.includes(state) ? prev.filter((item) => item !== state) : [...prev, state],
    );
    setPage(1);
  }, []);

  const toggleStatus = useCallback((status: CompanyStatus) => {
    setStatuses((prev) =>
      prev.includes(status) ? prev.filter((item) => item !== status) : [...prev, status],
    );
    setPage(1);
  }, []);

  const clearStates = useCallback(() => {
    setStates([]);
    setPage(1);
  }, []);

  const clearStatuses = useCallback(() => {
    setStatuses([]);
    setPage(1);
  }, []);

  /** Clears only state and status filters while keeping the active search query intact. */
  const clearFilters = useCallback(() => {
    setStates([]);
    setStatuses([]);
    setPage(1);
  }, []);

  const resetAll = useCallback(() => {
    setQueryState('');
    setStates([]);
    setStatuses([]);
    setSortByState('relevance');
    setPage(1);
  }, []);

  const setSortBy = useCallback((next: SortOption) => {
    setSortByState(next);
    setPage(1);
  }, []);

  const setPageSize = useCallback((next: number) => {
    setPageSizeState(next);
    setPage(1);
  }, []);

  return {
    query,
    debouncedQuery,
    setQuery,
    states,
    statuses,
    toggleState,
    toggleStatus,
    clearStates,
    clearStatuses,
    clearFilters,
    sortBy,
    setSortBy,
    page: safePage,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    totalRecords: COMPANIES.length,
    filteredResults,
    paginatedResults,
    facetCounts,
    suggestions,
    isFiltered,
    isSearching: query !== debouncedQuery,
    resetAll,
  };
}
