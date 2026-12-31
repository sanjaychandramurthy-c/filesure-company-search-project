import { describe, expect, it } from 'vitest';
import { COMPANIES } from '@/data';
import { applyFacetFilters, createSearchEngine, serializeCompaniesToCsv } from '@/lib';

const engine = createSearchEngine(COMPANIES);

describe('Filesure QA Edge-Case, Special-Character & Performance Suite', () => {
  it('handles empty, whitespace, and punctuation-only queries gracefully', () => {
    expect(engine.search('')).toHaveLength(600);
    expect(engine.search('   \t\n  ')).toHaveLength(600);
    expect(engine.search('!!!')).toHaveLength(0);
    expect(engine.search('???***')).toHaveLength(0);
  });

  it('handles very long inputs (500–2000 chars) safely without crashing or hanging', () => {
    const unbrokenLong = 'a'.repeat(2000);
    const start1 = performance.now();
    const res1 = engine.search(unbrokenLong);
    const elapsed1 = performance.now() - start1;
    expect(res1).toHaveLength(0);
    expect(elapsed1).toBeLessThan(500);

    const manyWordsLong = 'quantum banana helicopter '.repeat(40);
    const start2 = performance.now();
    const res2 = engine.search(manyWordsLong);
    const elapsed2 = performance.now() - start2;
    expect(res2).toHaveLength(0);
    expect(elapsed2).toBeLessThan(500);

    // Suggestions also stay fast & empty on long junk
    const start3 = performance.now();
    expect(engine.suggest(unbrokenLong, 3)).toHaveLength(0);
    expect(performance.now() - start3).toBeLessThan(200);
  });

  it('handles special characters, regex metacharacters, XSS strings, and Unicode', () => {
    // Parentheses inside real company names
    const parensResult = engine.search('(India)');
    expect(parensResult.length).toBeGreaterThan(0);

    // Regex metacharacters must never throw
    expect(() => engine.search('.*+?^${}()|[]\\')).not.toThrow();
    expect(() => engine.search('[a-z]+(test')).not.toThrow();
    expect(engine.search('.*+?^${}()|[]\\')).toHaveLength(0);

    // XSS / HTML payload returns 0 results safely
    expect(engine.search('<script>alert(1)</script>')).toHaveLength(0);

    // Quotes, ampersands, Unicode
    expect(() => engine.search('"Bluepeak" & Co')).not.toThrow();
    expect(engine.search('भारत कंपनी')).toHaveLength(0);
  });

  it('executes common searches quickly (< 200 ms average even under heavy load)', () => {
    const queries = [
      'Kaveriya Tradng',
      'Everline Foods Pvt Ltd',
      'Manthan Logistics',
      'U63241UP2023PTC100000',
      'Bluepeak Software India Private Limited',
      'Zpehyrus Logisitcs',
      'zzzznonexistent9999',
    ];
    const start = performance.now();
    for (let i = 0; i < 5; i++) {
      for (const q of queries) {
        engine.search(q);
      }
    }
    const avgMs = (performance.now() - start) / (queries.length * 5);
    expect(avgMs).toBeLessThan(200);
  });

  it('handles combined search + multi-state + multi-status filters cleanly', () => {
    const base = engine.search('Chemicals');
    const combined = applyFacetFilters(base, {
      states: ['Maharashtra', 'Gujarat', 'Rajasthan'],
      statuses: ['Active', 'Amalgamated'],
    });
    expect(combined.length).toBeGreaterThan(0);
    for (const r of combined) {
      expect(['Maharashtra', 'Gujarat', 'Rajasthan']).toContain(r.company.state);
      expect(['Active', 'Amalgamated']).toContain(r.company.status);
    }

    const csv = serializeCompaniesToCsv(combined.map((r) => r.company));
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv.trim().split('\r\n').length).toBe(combined.length + 1);
  });
});
