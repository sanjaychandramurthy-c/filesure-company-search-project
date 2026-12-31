import {
  COMPANY_STATUSES,
  INDIAN_STATES,
  type CompanySearchResult,
  type CompanyStatus,
  type FilterState,
  type IndianState,
  type SortOption,
} from '@/types';

export function applyFacetFilters(
  results: readonly CompanySearchResult[],
  filters: Pick<FilterState, 'states' | 'statuses'>,
): CompanySearchResult[] {
  const hasStateFilter = filters.states.length > 0;
  const hasStatusFilter = filters.statuses.length > 0;
  if (!hasStateFilter && !hasStatusFilter) return [...results];

  const stateSet = new Set(filters.states);
  const statusSet = new Set(filters.statuses);

  return results.filter(({ company }) => {
    if (hasStateFilter && !stateSet.has(company.state)) return false;
    if (hasStatusFilter && !statusSet.has(company.status)) return false;
    return true;
  });
}

export function sortResults(
  results: readonly CompanySearchResult[],
  sortBy: SortOption,
  hasQuery: boolean,
): CompanySearchResult[] {
  const sorted = [...results];
  const effectiveSort: SortOption = sortBy === 'relevance' && !hasQuery ? 'name-asc' : sortBy;

  sorted.sort((a, b) => {
    switch (effectiveSort) {
      case 'relevance':
        if (a.score !== b.score) return a.score - b.score;
        return a.company.registeredName.localeCompare(b.company.registeredName);
      case 'name-asc':
        return a.company.registeredName.localeCompare(b.company.registeredName);
      case 'name-desc':
        return b.company.registeredName.localeCompare(a.company.registeredName);
      case 'date-desc':
        return b.company.incorporationDate.localeCompare(a.company.incorporationDate);
      case 'date-asc':
        return a.company.incorporationDate.localeCompare(b.company.incorporationDate);
      case 'capital-desc':
        return b.company.paidUpCapitalInr - a.company.paidUpCapitalInr;
      case 'cin-asc':
        return a.company.registrationNumber.localeCompare(b.company.registrationNumber);
    }
  });

  return sorted;
}

export function computeFacetCounts(
  baseResults: readonly CompanySearchResult[],
  filters: Pick<FilterState, 'states' | 'statuses'>,
): {
  states: Record<IndianState, number>;
  statuses: Record<CompanyStatus, number>;
} {
  const states = Object.fromEntries(INDIAN_STATES.map((s) => [s, 0])) as Record<IndianState, number>;
  const statuses = Object.fromEntries(COMPANY_STATUSES.map((s) => [s, 0])) as Record<
    CompanyStatus,
    number
  >;

  const statusSet = new Set(filters.statuses);
  const stateSet = new Set(filters.states);

  for (const { company } of baseResults) {
    // State counts reflect active status filters so users see reachable combinations
    if (statusSet.size === 0 || statusSet.has(company.status)) {
      states[company.state] += 1;
    }
    // Status counts reflect active state filters
    if (stateSet.size === 0 || stateSet.has(company.state)) {
      statuses[company.status] += 1;
    }
  }

  return { states, statuses };
}
