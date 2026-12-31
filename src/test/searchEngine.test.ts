import { describe, expect, it } from 'vitest';
import { COMPANIES } from '@/data';
import {
  applyFacetFilters,
  computeFacetCounts,
  createSearchEngine,
  damerauLevenshtein,
  sortResults,
} from '@/lib';

const engine = createSearchEngine(COMPANIES);

describe('damerauLevenshtein', () => {
  it('scores insertion, deletion, substitution, and adjacent transposition as 1 edit', () => {
    expect(damerauLevenshtein('kaveriya', 'kaveriya')).toBe(0);
    expect(damerauLevenshtein('kaveriya', 'kaveeriya')).toBe(1); // insertion
    expect(damerauLevenshtein('kaveriya', 'kaveriy')).toBe(1); // deletion
    expect(damerauLevenshtein('kaveriya', 'kaveriyo')).toBe(1); // substitution
    expect(damerauLevenshtein('kaveriya', 'kvaeriya')).toBe(1); // adjacent transposition
    expect(damerauLevenshtein('manthan', 'mnathan')).toBe(1); // adjacent transposition
  });
});

describe('CompanySearchEngine — original 600-company dataset', () => {
  it('returns all 600 companies when query is empty or whitespace-only', () => {
    expect(engine.search('').length).toBe(600);
    expect(engine.search('    ').length).toBe(600);
  });

  it('1. matches exact registered company names with exact-name attribution', () => {
    const results = engine.search('Quillon Agro India Private Limited');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].company.registeredName).toBe('Quillon Agro India Private Limited');
    expect(results[0].primaryReason).toBe('exact-name');
    expect(results[0].score).toBeLessThanOrEqual(0.02);
    expect(results[0].matchExplanation).toMatch(/Exact registered company name/i);
  });

  it('2. matches previous company names (`old_name`) — exact, partial, and fuzzy', () => {
    // Exact previous name
    const exactPrev = engine.search('Everline Foods Pvt Ltd');
    const quillonHit = exactPrev.find(
      (r) => r.company.registrationNumber === 'U91543WB1991PTC100411',
    );
    expect(quillonHit).toBeDefined();
    expect(quillonHit!.primaryReason).toBe('exact-previous-name');
    expect(quillonHit!.matchExplanation).toContain('Everline Foods Pvt Ltd');

    // Partial previous name
    const partialPrev = engine.search('Harbourly Electricals Private');
    expect(
      partialPrev.some((r) => r.company.registrationNumber === 'U16488TG1997PTC100685'),
    ).toBe(true);

    // Fuzzy previous name (typo in old name)
    const fuzzyPrev = engine.search('Everlne Foods Pvt');
    expect(
      fuzzyPrev.some(
        (r) =>
          r.company.registrationNumber === 'U91543WB1991PTC100411' &&
          r.primaryReason === 'fuzzy-previous-name',
      ),
    ).toBe(true);
  });

  it('3. matches company registration numbers (exact, prefix, partial, lowercase, spaced)', () => {
    const target = COMPANIES[12];
    const cin = target.registrationNumber;

    // Exact CIN
    const exact = engine.search(cin);
    expect(exact[0].company.id).toBe(target.id);
    expect(exact[0].score).toBe(0);
    expect(exact[0].primaryReason).toBe('exact-cin');
    expect(exact[0].matchExplanation).toMatch(/Exact CIN/i);

    // Lowercase + spaces
    const spaced = `  ${cin.slice(0, 6).toLowerCase()} ${cin.slice(6, 12).toLowerCase()}  ${cin.slice(12)}  `;
    const normalized = engine.search(spaced);
    expect(normalized[0].company.id).toBe(target.id);
    expect(normalized[0].primaryReason).toBe('exact-cin');

    // Prefix CIN
    const prefix = engine.search(cin.slice(0, 12));
    expect(prefix.some((r) => r.company.id === target.id)).toBe(true);
    expect(prefix.find((r) => r.company.id === target.id)?.primaryReason).toBe('prefix-cin');

    // Partial middle/end sequence digits
    const seq = cin.slice(15);
    const partial = engine.search(seq);
    expect(partial.some((r) => r.company.id === target.id)).toBe(true);
    expect(partial.find((r) => r.company.id === target.id)?.primaryReason).toBe('partial-cin');
  });

  it('4. supports partial word and prefix matching', () => {
    const prefixResults = engine.search('Sahyad');
    expect(prefixResults.length).toBeGreaterThan(5);
    expect(
      prefixResults.every(
        (r) =>
          /sahyad/i.test(r.company.registeredName) ||
          r.company.previousNames.some((p) => /sahyad/i.test(p.name)),
      ),
    ).toBe(true);

    const wordResults = engine.search('Packaging');
    expect(wordResults.length).toBeGreaterThan(10);
  });

  it('5 & 6. tolerates character insertion, deletion, substitution, and transposition', () => {
    // Insertion
    const inserted = engine.search('Blluepeak Chemicals');
    expect(inserted[0].company.registeredName).toContain('Bluepeak Chemicals');
    expect(inserted[0].matchExplanation).toMatch(/edit/i);

    // Deletion
    const deleted = engine.search('Kaveriya Tradng');
    expect(deleted.length).toBeGreaterThan(0);
    expect(deleted[0].company.registeredName).toContain('Kaveriya Trading');

    // Adjacent transposition
    const transposed1 = engine.search('Zpehyrus Logisitcs');
    expect(transposed1.length).toBeGreaterThan(0);
    expect(transposed1[0].company.registeredName).toBe('Zephyrus Logistics Private Limited');
    expect(transposed1[0].primaryReason).toBe('fuzzy-name');

    // Substitution
    const substituted = engine.search('Rangoliya Healtcare');
    expect(substituted.length).toBeGreaterThan(0);
    expect(substituted[0].company.registeredName).toContain('Rangoliya Healthcare');
  });

  it('7. normalizes case and internal/surrounding whitespace', () => {
    const messy = '   bluepeak     software   india   PRIVATE   limited   ';
    const results = engine.search(messy);
    expect(results[0].company.registeredName).toBe('Bluepeak Software India Private Limited');
    expect(results[0].primaryReason).toBe('exact-name');

    const compact = engine.search('falconrysoftware');
    expect(compact.length).toBeGreaterThan(0);
    expect(compact[0].company.registeredName).toContain('Falconry Software');
  });

  it('8. differentiates near-identical company names accurately', () => {
    const bluepeak = engine.search('Bluepeak Trading Private Limited');
    expect(bluepeak[0].company.registeredName).toBe('Bluepeak Trading Private Limited');
    expect(bluepeak[0].primaryReason).toBe('exact-name');

    const bluepeakIndia = engine.search('Bluepeak Trading India Private Limited');
    expect(bluepeakIndia[0].company.registeredName).toBe('Bluepeak Trading India Private Limited');
    expect(bluepeakIndia[0].primaryReason).toBe('exact-name');

    const manthan = engine.search('Manthan Logistics Private Limited');
    expect(manthan[0].company.registeredName).toBe('Manthan Logistics Private Limited');
    expect(manthan.length).toBeGreaterThanOrEqual(5);
  });

  it('9. prioritizes exact CIN > exact name > exact previous name > partial > fuzzy', () => {
    const target = COMPANIES.find((c) => c.registrationNumber === 'U91543WB1991PTC100411')!;
    const exactCinScore = engine.search(target.registrationNumber)[0].score;
    const exactNameScore = engine.search(target.registeredName)[0].score;
    const exactPrevScore = engine.search(target.previousNames[0].name).find(
      (r) => r.company.id === target.id,
    )!.score;
    const partialNameScore = engine.search('Quillon Agro').find(
      (r) => r.company.id === target.id,
    )!.score;
    const fuzzyNameScore = engine.search('Quilon Argo').find(
      (r) => r.company.id === target.id,
    )!.score;

    expect(exactCinScore).toBeLessThan(exactNameScore);
    expect(exactNameScore).toBeLessThan(exactPrevScore);
    expect(exactPrevScore).toBeLessThan(partialNameScore);
    expect(partialNameScore).toBeLessThan(fuzzyNameScore);
  });

  it('10 & 11. provides valid highlight index ranges and clear match explanations', () => {
    const results = engine.search('  kaveriya   trading  ');
    expect(results.length).toBeGreaterThan(0);

    for (const item of results.slice(0, 5)) {
      expect(item.matchExplanation).toBeTruthy();
      expect(item.primaryReason).toBeTruthy();
      for (const m of item.matches) {
        expect(m.indices.length).toBeGreaterThan(0);
        for (const [start, end] of m.indices) {
          expect(start).toBeGreaterThanOrEqual(0);
          expect(end).toBeGreaterThanOrEqual(start);
          expect(end).toBeLessThan(m.matchedValue.length);
        }
      }
    }
  });

  it('rejects unrelated searches with zero false positives', () => {
    expect(engine.search('Quantum Banana Helicopter')).toHaveLength(0);
    expect(engine.search('Pizza Hut Delivery')).toHaveLength(0);
    expect(engine.search('zzzznonexistentcompany9999')).toHaveLength(0);
    expect(engine.search('xyzqwertyuiop')).toHaveLength(0);
  });

  it('integrates cleanly with filters, facet counts, and sorting', () => {
    const base = engine.search('');
    const filtered = applyFacetFilters(base, {
      states: ['Maharashtra'],
      statuses: ['Active'],
    });
    expect(filtered.length).toBeGreaterThan(0);

    const facets = computeFacetCounts(base, {
      states: ['Maharashtra'],
      statuses: ['Active'],
    });
    expect(facets.statuses.Active).toBe(filtered.length);

    const byCapital = sortResults(base.slice(0, 40), 'capital-desc', false);
    expect(byCapital[0].company.paidUpCapitalInr).toBeGreaterThanOrEqual(
      byCapital[1].company.paidUpCapitalInr,
    );
  });

  it('returns relaxed Did-you-mean suggestions for heavily misspelled queries', () => {
    const suggestions = engine.suggest('Sahyadrya Hlthcare', 3);
    expect(suggestions.length).toBeGreaterThan(0);
    expect(engine.suggest('zzzznonexistentcompany9999', 3)).toHaveLength(0);
  });
});
