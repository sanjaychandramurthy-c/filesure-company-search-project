import { useEffect } from 'react';
import {
  COMPANY_STATUSES,
  INDIAN_STATES,
  type CompanyStatus,
  type FilterState,
  type IndianState,
  type SortOption,
} from '@/types';

const VALID_STATES = new Set<string>(INDIAN_STATES);
const VALID_STATUSES = new Set<string>(COMPANY_STATUSES);
const VALID_SORTS = new Set<string>([
  'relevance',
  'name-asc',
  'name-desc',
  'date-desc',
  'date-asc',
  'capital-desc',
  'cin-asc',
]);

export interface UrlStateSnapshot extends FilterState {
  sortBy: SortOption;
}

export function readInitialUrlState(): UrlStateSnapshot {
  if (typeof window === 'undefined') {
    return { query: '', states: [], statuses: [], sortBy: 'relevance' };
  }

  const params = new URLSearchParams(window.location.search);
  const query = params.get('q') ?? '';
  const states = (params.get('state')?.split(',') ?? [])
    .map((s) => s.trim())
    .filter((s): s is IndianState => VALID_STATES.has(s));
  const statuses = (params.get('status')?.split(',') ?? [])
    .map((s) => s.trim())
    .filter((s): s is CompanyStatus => VALID_STATUSES.has(s));
  const rawSort = params.get('sort') ?? 'relevance';
  const sortBy: SortOption = VALID_SORTS.has(rawSort) ? (rawSort as SortOption) : 'relevance';

  return { query, states, statuses, sortBy };
}

export function useUrlSync(state: UrlStateSnapshot): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();

    if (state.query.trim()) params.set('q', state.query.trim());
    if (state.states.length > 0) params.set('state', state.states.join(','));
    if (state.statuses.length > 0) params.set('status', state.statuses.join(','));
    if (state.sortBy !== 'relevance') params.set('sort', state.sortBy);

    const search = params.toString();
    const nextUrl = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [state.query, state.states, state.statuses, state.sortBy]);
}
