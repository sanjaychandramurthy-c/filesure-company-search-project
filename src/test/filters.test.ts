import { describe, expect, it } from 'vitest';
import { COMPANIES } from '@/data';
import { applyFacetFilters, computeFacetCounts, createSearchEngine } from '@/lib';
import { COMPANY_STATUSES, INDIAN_STATES } from '@/types';

const engine = createSearchEngine(COMPANIES);

describe('State & Status Filtering on original 600-company dataset', () => {
  it('filters accurately by each of the 10 Indian states individually', () => {
    const base = engine.search('');
    let sumAcrossStates = 0;

    for (const state of INDIAN_STATES) {
      const results = applyFacetFilters(base, { states: [state], statuses: [] });
      expect(results.length).toBeGreaterThan(0);
      expect(results.every((r) => r.company.state === state)).toBe(true);
      sumAcrossStates += results.length;
    }

    expect(sumAcrossStates).toBe(600);
  });

  it('filters accurately by each of the 4 company registration statuses individually', () => {
    const base = engine.search('');
    let sumAcrossStatuses = 0;

    for (const status of COMPANY_STATUSES) {
      const results = applyFacetFilters(base, { states: [], statuses: [status] });
      expect(results.length).toBeGreaterThan(0);
      expect(results.every((r) => r.company.status === status)).toBe(true);
      sumAcrossStatuses += results.length;
    }

    expect(sumAcrossStatuses).toBe(600);
  });

  it('supports combined multi-state and multi-status filtering', () => {
    const base = engine.search('');
    const results = applyFacetFilters(base, {
      states: ['Maharashtra', 'Telangana'],
      statuses: ['Active', 'Strike Off'],
    });
    expect(results.length).toBeGreaterThan(0);
    for (const item of results) {
      expect(['Maharashtra', 'Telangana']).toContain(item.company.state);
      expect(['Active', 'Strike Off']).toContain(item.company.status);
    }

    const facets = computeFacetCounts(base, {
      states: ['Maharashtra', 'Telangana'],
      statuses: ['Active', 'Strike Off'],
    });
    expect(facets.statuses.Active + facets.statuses['Strike Off']).toBe(results.length);
  });

  it('preserves active search query results when filters are applied and cleared', () => {
    const queryResults = engine.search('Manthan');
    expect(queryResults.length).toBeGreaterThan(10);

    const activeOnly = applyFacetFilters(queryResults, {
      states: [],
      statuses: ['Active'],
    });
    expect(activeOnly.length).toBeGreaterThan(0);
    expect(activeOnly.length).toBeLessThan(queryResults.length);

    // Clearing filters (states: [], statuses: []) restores exact query result set
    const afterClearFilters = applyFacetFilters(queryResults, {
      states: [],
      statuses: [],
    });
    expect(afterClearFilters.map((r) => r.company.id)).toEqual(
      queryResults.map((r) => r.company.id),
    );
  });
});
